import { haversineKm, type GeoPoint } from '../shared/strategy/eta-estimator.ts';

/** OSRM trả về hai đầu tuyến trên đường xe chạy, có thể lệch vài mét so với ghim bản đồ. */
export function prepareRoute(from: GeoPoint, to: GeoPoint, road: GeoPoint[] | null) {
  const points = [from];
  const distances = [0];
  for (const p of [...(road ?? []), to]) {
    const km = haversineKm(points.at(-1)!, p);
    if (km === 0) continue;
    points.push(p);
    distances.push(distances.at(-1)! + km);
  }
  return { points, distances, hasRoad: road !== null };
}

/** Tìm vị trí theo chiều dài tích lũy, chia nét đường đúng tại ghim xe. */
export function splitRoute(route: ReturnType<typeof prepareRoute>, progress: number) {
  const { points, distances } = route;
  const target = distances.at(-1)! * progress;
  const end = distances.findIndex(km => km >= target);
  if (end === 0) return { ...points[0], traveled: [points[0]], remaining: points };
  if (end === -1 || progress >= 1) return { ...points.at(-1)!, traveled: points, remaining: [points.at(-1)!] };

  const a = points[end - 1], b = points[end];
  const fraction = (target - distances[end - 1]) / (distances[end] - distances[end - 1]);
  const position = {
    lat: a.lat + (b.lat - a.lat) * fraction,
    lng: a.lng + (b.lng - a.lng) * fraction,
  };
  return {
    ...position,
    traveled: [...points.slice(0, end), position],
    remaining: [position, ...points.slice(end)],
  };
}
