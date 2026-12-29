// MapsSubsystem – phân hệ giao tiếp Actor S2 (Bản đồ), thay cho lớp phân tích MapsBoundary (báo cáo 3.3.1).
// Thiết kế: docs/design/M1-tuan2-ghep-noi-maps.md. Controller dùng getEtaEstimator() và getRescueRoute().
import { AverageSpeedEtaEstimator, type Estimate, type GeoPoint, type IEtaEstimator } from '../shared/strategy/eta-estimator.ts';

/** Một tuyến đường do Maps trả về. */
export type Route = { distanceKm: number; durationMinutes: number };

/** Interface của phân hệ: đổi nhà cung cấp bản đồ (OSRM, Google, Mapbox…) chỉ cần cài lại interface này. */
export interface IMapsSubsystem {
  /** Tuyến lái xe từ từng điểm `origins` tới `destination`; null = Maps không tìm được đường. Lỗi mạng/timeout → ném lỗi. */
  routeMany(origins: GeoPoint[], destination: GeoPoint): Promise<(Route | null)[]>;
  /** Hình dạng tuyến lái xe từ trạm tới sự cố, độc lập với ETA do công ty nhập. */
  routeGeometry(from: GeoPoint, to: GeoPoint): Promise<GeoPoint[] | null>;
}

const publicServer = 'https://router.project-osrm.org';
let nextCall = 0;

/**
 * OSRM Table API (https://project-osrm.org): 1 request cho cả danh sách trạm.
 * shortcut: mặc định dùng máy chủ demo công khai router.project-osrm.org (lưu lượng thấp, không SLA);
 * chạy thật thì tự host OSRM và đặt OSRM_URL.
 */
export class OsrmMapsSubsystem implements IMapsSubsystem {
  readonly baseUrl: string;
  readonly timeoutMs: number;

  constructor(baseUrl = process.env.OSRM_URL ?? publicServer, timeoutMs = 3000) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
  }

  private async request(path: string) {
    // Máy chủ demo cho phép tối đa một lần gọi mỗi giây, kể cả khi hai màn hình mở cùng lúc.
    if (this.baseUrl === publicServer) {
      const now = Date.now();
      const wait = Math.max(0, nextCall - now);
      if (wait >= this.timeoutMs) throw new Error('OSRM đang bận');
      nextCall = now + wait + 1000;
      if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    }
    return fetch(this.baseUrl + path, {
      headers: { 'User-Agent': 'IT4490-RoadsideAssistance-Demo/1.0' },
      signal: AbortSignal.timeout(this.timeoutMs),
    });
  }

  async routeGeometry(from: GeoPoint, to: GeoPoint): Promise<GeoPoint[] | null> {
    const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
    const r = await this.request(`/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=false`);
    if (!r.ok) return null;
    const data = await r.json() as { code: string; routes?: { geometry?: { type: string; coordinates: unknown } }[] };
    const line = data.routes?.[0]?.geometry;
    if (data.code !== 'Ok' || line?.type !== 'LineString' || !Array.isArray(line.coordinates)) return null;
    const points: GeoPoint[] = [];
    for (const pair of line.coordinates) {
      if (!Array.isArray(pair)) return null;
      const [lng, lat] = pair; // GeoJSON ghi kinh độ trước, Leaflet dùng { lat, lng }.
      if (!Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
      points.push({ lat, lng });
    }
    return points.length >= 2 ? points : null;
  }

  async routeMany(origins: GeoPoint[], destination: GeoPoint): Promise<(Route | null)[]> {
    if (origins.length === 0) return [];
    const coords = [destination, ...origins].map((p) => `${p.lng},${p.lat}`).join(';');
    const sources = origins.map((_, i) => i + 1).join(';');
    const r = await this.request(`/table/v1/driving/${coords}?sources=${sources}&destinations=0&annotations=duration,distance`);
    const data = await r.json() as { code: string; durations?: (number | null)[][]; distances?: (number | null)[][] };
    if (!r.ok || data.code !== 'Ok' || !data.durations || !data.distances) throw new Error(`OSRM lỗi: ${data.code ?? r.status}`);
    return origins.map((_, i) => {
      const seconds = data.durations![i]?.[0];
      const meters = data.distances![i]?.[0];
      return seconds == null || meters == null ? null : { distanceKm: meters / 1000, durationMinutes: seconds / 60 };
    });
  }
}

/**
 * IEtaEstimator dựa trên MapsSubsystem: ETA = ceil(dispatchMinutes + thời gian lái xe × trafficFactor).
 * Maps lỗi/timeout → dùng `fallback` cho cả danh sách; Maps không có đường cho 1 trạm → fallback cho trạm đó.
 * shortcut: trafficFactor 1.5 bù việc OSRM tính tốc độ đường thông thoáng (không có dữ liệu kẹt xe).
 */
export class MapsEtaEstimator implements IEtaEstimator {
  readonly maps: Pick<IMapsSubsystem, 'routeMany'>;
  readonly fallback: IEtaEstimator;
  readonly dispatchMinutes: number;
  readonly trafficFactor: number;

  constructor(maps: Pick<IMapsSubsystem, 'routeMany'>, fallback: IEtaEstimator = new AverageSpeedEtaEstimator(), dispatchMinutes = 10, trafficFactor = 1.5) {
    this.maps = maps;
    this.fallback = fallback;
    this.dispatchMinutes = dispatchMinutes;
    this.trafficFactor = trafficFactor;
  }

  async estimate(from: GeoPoint, to: GeoPoint): Promise<Estimate> {
    return (await this.estimateMany([from], to))[0];
  }

  async estimateMany(from: GeoPoint[], to: GeoPoint): Promise<Estimate[]> {
    let routes: (Route | null)[];
    try {
      routes = await this.maps.routeMany(from, to);
    } catch (e) {
      console.warn('MapsSubsystem không phản hồi, dùng ước tính đường chim bay:', (e as Error).message);
      return this.fallback.estimateMany(from, to);
    }
    return Promise.all(routes.map((route, i) => route
      ? {
        distanceKm: Math.round(route.distanceKm * 10) / 10,
        etaMinutes: Math.ceil(this.dispatchMinutes + route.durationMinutes * this.trafficFactor),
      }
      : this.fallback.estimate(from[i], to)));
  }
}

let instance: IEtaEstimator | undefined;

// Lưu cả Promise để hai bên mở cùng lúc vẫn chỉ gọi OSRM một lần. Không lưu vào SQLite.
const routes = new Map<string, Promise<GeoPoint[] | null>>();

export function getRescueRoute(id: number, from: GeoPoint, to: GeoPoint): Promise<GeoPoint[] | null> {
  if (process.env.MAPS_PROVIDER === 'offline' || (from.lat === to.lat && from.lng === to.lng)) {
    return Promise.resolve(null);
  }
  const key = [id, from.lat, from.lng, to.lat, to.lng].join(':');
  const cached = routes.get(key);
  if (cached) return cached;
  const route = new OsrmMapsSubsystem().routeGeometry(from, to).catch(() => null);
  if (routes.size >= 100) routes.delete(routes.keys().next().value!);
  routes.set(key, route);
  // Lỗi tạm thời chỉ ảnh hưởng lần xem này. Mở lại đơn sẽ thử lấy tuyến mới.
  route.then(points => {
    if (!points && routes.get(key) === route) routes.delete(key);
  });
  return route;
}

/** Estimator dùng chung cho ghép nối (UC03) và tạo đơn. MAPS_PROVIDER=offline → chỉ đường chim bay (test, máy không có mạng). */
export function getEtaEstimator(): IEtaEstimator {
  return (instance ??= process.env.MAPS_PROVIDER === 'offline'
    ? new AverageSpeedEtaEstimator()
    : new MapsEtaEstimator(new OsrmMapsSubsystem()));
}
