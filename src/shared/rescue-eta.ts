/** Sau mỗi lần đổi ETA chỉ nội suy đoạn đường còn lại, giữ nguyên thời điểm xuất phát. */
export type RescueEta = {
  startedAt: string | null;
  etaMinutes: number | null;
  etaUpdatedAt: string | null;
  etaProgress: number;
};

export function journeyAt(eta: RescueEta, now: number) {
  const start = Date.parse(eta.etaUpdatedAt ?? eta.startedAt ?? '');
  if (!Number.isFinite(start) || !eta.etaMinutes || eta.etaMinutes <= 0) return null;
  const duration = eta.etaMinutes * 60_000;
  const arrival = start + duration;
  const remaining = Math.min(duration, Math.max(0, arrival - now));
  const progress = 1 - (1 - eta.etaProgress) * (remaining / duration);
  return { progress, arrival, seconds: Math.ceil(remaining / 1000) };
}
