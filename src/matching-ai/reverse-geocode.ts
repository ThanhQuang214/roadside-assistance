// Tra cứu địa chỉ gần tọa độ bằng Nominatim; giới hạn tốc độ trên mỗi tiến trình và cache kết quả.
import type { GeoPoint } from '../shared/strategy/eta-estimator.ts';

const cache = new Map<string, { address: string; expires: number }>();
let lastRequest = 0;
let inFlight = false;

export async function reverseGeocode({ lat, lng }: GeoPoint): Promise<string> {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.address;
  if (inFlight || Date.now() - lastRequest < 1100) throw new Error('Geocoding rate limit');
  inFlight = true;
  lastRequest = Date.now();
  try {
    const base = (process.env.GEOCODING_URL ?? 'https://nominatim.openstreetmap.org').replace(/\/$/, '');
    const query = new URLSearchParams({ format: 'jsonv2', lat: String(lat), lon: String(lng), 'accept-language': 'vi' });
    const response = await fetch(`${base}/reverse?${query}`, {
      headers: { 'User-Agent': 'RoadsideAssistanceStudentProject/1.0', 'Accept': 'application/json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Geocoding HTTP ${response.status}`);
    const data = await response.json() as { display_name?: unknown };
    if (typeof data.display_name !== 'string' || !data.display_name.trim()) throw new Error('No address');
    const address = data.display_name.trim().slice(0, 255);
    if (cache.size >= 500) cache.delete(cache.keys().next().value!);
    cache.set(key, { address, expires: Date.now() + 24 * 60 * 60 * 1000 });
    return address;
  } finally {
    inFlight = false;
  }
}
