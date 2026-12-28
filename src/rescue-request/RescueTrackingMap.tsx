import { useEffect, useState } from 'react';
import { MarkersMap } from '../shared/ui/map.tsx';
import type { RescueRequest } from './rescue-store.ts';

export function RescueTrackingMap({ request }: {
  request: Pick<RescueRequest, 'status' | 'startedAt' | 'etaMinutes' | 'lat' | 'lng' | 'company'>;
}) {
  const { status, startedAt, etaMinutes, lat, lng, company } = request;
  const [now, setNow] = useState(Date.now);
  const start = Date.parse(startedAt ?? '');
  const duration = (etaMinutes ?? 0) * 60_000;
  const simulating = status === 'InProgress' && Number.isFinite(start) && Number.isFinite(duration) && duration > 0;

  useEffect(() => {
    if (!simulating) return;
    const end = start + duration;
    const current = Date.now();
    setNow(current);
    if (current >= end) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= end) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [simulating, start, duration]);

  const elapsed = simulating ? Math.min(duration, Math.max(0, now - start)) : 0;
  const progress = simulating ? elapsed / duration : 0;
  const remainingSeconds = Math.ceil((duration - elapsed) / 1000);
  const vehicle = simulating ? {
    lat: company.stationLat + (lat - company.stationLat) * progress,
    lng: company.stationLng + (lng - company.stationLng) * progress,
    label: progress === 1 ? 'Xe cứu hộ đã đến nơi (mô phỏng)' : 'Xe cứu hộ đang đến (mô phỏng)',
  } : undefined;

  return (
    <section aria-label="Bản đồ theo dõi cứu hộ" className="flex flex-col gap-2">
      {vehicle && <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-control bg-status-active-bg px-3 py-2 text-body-sm text-status-active-fg">
        <span className="font-medium">Vị trí mô phỏng</span>
        {progress === 1
          ? <span role="status">Đã đến nơi (mô phỏng)</span>
          : <span>Dự kiến còn {Math.floor(remainingSeconds / 60)} phút {remainingSeconds % 60} giây</span>}
      </div>}
      <MarkersMap height={220} vehicle={vehicle} markers={[
        { id: 'incident', lat, lng, label: 'Vị trí sự cố', tone: 'danger' },
        { id: 'station', lat: company.stationLat, lng: company.stationLng, label: `Trạm ${company.name}`, tone: 'primary' },
      ]} />
    </section>
  );
}
