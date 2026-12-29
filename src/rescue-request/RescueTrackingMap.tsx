import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { apiFetch } from '../auth/session.tsx';
import type { GeoPoint } from '../shared/strategy/eta-estimator.ts';
import { prepareRoute, splitRoute } from './tracking-route.ts';
import { journeyAt, type RescueEta } from '../shared/rescue-eta.ts';
import { formatTime } from '../shared/ui/format.ts';
import { MarkersMap } from '../shared/ui/map.tsx';
import type { RescueRequest } from './rescue-store.ts';

type Tracking = RescueEta & Pick<RescueRequest, 'status'>;

function useJourney(request: Tracking) {
  const [, tick] = useReducer(n => n + 1, 0);
  const journey = request.status === 'InProgress' ? journeyAt(request, Date.now()) : null;
  const deadline = journey?.seconds ? journey.arrival : null;
  useEffect(() => {
    if (deadline === null) return;
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);
  return journey;
}

function countdown(seconds: number) {
  return `${Math.floor(seconds / 60)} phút ${String(seconds % 60).padStart(2, '0')} giây`;
}

export function RequestEta({ request }: { request: Tracking }) {
  const journey = useJourney(request);
  if (request.status === 'Accepted') return <>Chờ lên đường · ETA {request.etaMinutes} phút</>;
  if (!journey) return null;
  return journey.seconds ? <>ETA · {countdown(journey.seconds)}</> : <>Đã đến nơi</>;
}

type MapRequest = Tracking & Pick<RescueRequest, 'id' | 'lat' | 'lng' | 'company'>;

function useTrackingRoute({ id, status, lat, lng, company }: MapRequest) {
  const { stationLat, stationLng } = company;
  const key = status === 'InProgress' ? [id, stationLat, stationLng, lat, lng].join(':') : null;
  const [result, setResult] = useState<{ key: string; points: GeoPoint[] | null } | null>(null);
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const { signal } = controller;
    apiFetch<{ points: GeoPoint[] | null }>(`/rescue-requests/${id}/route`, { signal })
      .then(({ points }) => { if (!signal.aborted) setResult({ key, points }); })
      .catch(() => { if (!signal.aborted) setResult({ key, points: null }); });
    return () => controller.abort();
  }, [id, key]);
  return useMemo(() => result && result.key === key
    ? prepareRoute({ lat: stationLat, lng: stationLng }, { lat, lng }, result.points)
    : null, [key, result, stationLat, stationLng, lat, lng]);
}

export function RescueTrackingMap({ request }: { request: MapRequest }) {
  const { lat, lng, company, startedAt } = request;
  const journey = useJourney(request);
  // Trong lúc chờ lượt polling, phía khách có thể đã vẽ xa hơn mốc ETA mới vài giây.
  const last = useRef({ startedAt, progress: 0 });
  const progress = Math.max(journey?.progress ?? 0, last.current.startedAt === startedAt ? last.current.progress : 0);
  useEffect(() => { last.current = { startedAt, progress }; }, [startedAt, progress]);

  const station = { lat: company.stationLat, lng: company.stationLng };
  const route = useTrackingRoute(request);
  const vehicle = journey && route ? {
    ...splitRoute(route, progress),
    label: journey.seconds ? 'Xe cứu hộ đang đến (mô phỏng)' : 'Xe cứu hộ đã đến nơi (mô phỏng)',
    route: route.points,
    hasRoad: route.hasRoad,
  } : undefined;

  return (
    <section aria-label="Bản đồ theo dõi cứu hộ" className="flex flex-col gap-2">
      {journey && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface px-4 py-3">
          {journey.seconds > 0 ? <>
            <div>
              <p className="text-body-sm text-text-sub">{progress < 1 ? 'ETA · Đang trên đường' : 'ETA cập nhật'}</p>
              <p role="timer" className="text-title font-semibold tabular-nums text-primary">{countdown(journey.seconds)}</p>
            </div>
            <div className="text-right">
              <p className="text-caption text-text-sub">Dự kiến đến</p>
              <p className="text-heading tabular-nums">{formatTime(new Date(journey.arrival).toISOString())}</p>
            </div>
          </> : <p role="status" className="text-heading text-success">Đã đến nơi</p>}
        </div>
      )}
      <MarkersMap height={260} vehicle={vehicle} markers={[
        { id: 'incident', lat, lng, label: 'Vị trí sự cố', tone: 'danger' },
        { id: 'station', ...station, label: `Trạm ${company.name}`, tone: 'primary' },
      ]} />
    </section>
  );
}
