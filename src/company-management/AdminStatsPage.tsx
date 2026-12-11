// UC12 Thống kê vận hành – AdminStatsView, màn hình AD-02 /admin/stats (docs/design/M3-tuan3-thong-ke-kiem-duyet.md).
import { useEffect, useState } from 'react';
import { apiFetch } from '../auth/session.tsx';
import { RESCUE_STATUSES, type RescueStatus } from '../shared/state/rescue-request-state.ts';
import { ACTIVE_STATUSES } from '../rescue-request/rescue-validation.ts';
import { Alert, RESCUE_STATUS_UI } from '../shared/ui/feedback.tsx';
import { Button, CARD } from '../shared/ui/form.tsx';
import { INCIDENT_LABEL, type IncidentType } from '../matching-ai/incident-types.ts';
import { APPROVAL_LABEL, type ApprovalStatus } from './ApprovalChip.tsx';
import { AdminShell } from './AdminShell.tsx';

export type Stats = {
  requests: { total: number; byStatus: Record<RescueStatus, number>; completionRate: number | null };
  serviceTypes: { code: string; name: string; count: number }[];
  incidentTypes: { incidentType: IncidentType; count: number }[];
  companies: Record<ApprovalStatus, number>;
  reviews: { total: number; hidden: number; averageStars: number | null };
};
type Row = { key: string; label: string; value: number };

const percent = (r: number | null) => (r == null ? '–' : `${Math.round(r * 100)}%`);

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setStats(await apiFetch('/admin/stats'));
      setError('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  const s = stats;
  const active = s ? ACTIVE_STATUSES.reduce((sum, status) => sum + s.requests.byStatus[status], 0) : 0;
  return (
    <AdminShell>
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-title">Thống kê vận hành</h1>
          <Button variant="secondary" size="sm" loading={loading} loadingText="Đang tải…" onClick={load}>Làm mới</Button>
        </div>
        {error && <Alert>{error}</Alert>}
        {!s && !error && <p className="text-text-sub">Đang tải…</p>}
        {s && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Tile label="Tổng số yêu cầu" value={String(s.requests.total)} note={`${s.requests.byStatus.Completed} đã hoàn tất`} />
              <Tile label="Tỷ lệ hoàn thành" value={percent(s.requests.completionRate)} note="Hoàn tất / số đơn đã kết thúc" />
              <Tile label="Đơn đang mở" value={String(active)} note={`${s.requests.byStatus.AwaitingPayment} chờ thanh toán`} />
              <Tile label="Điểm đánh giá trung bình" value={s.reviews.averageStars == null ? '–' : `${s.reviews.averageStars.toFixed(1)} ★`}
                note={`${s.reviews.total - s.reviews.hidden} đánh giá hiển thị · ${s.reviews.hidden} bị ẩn`} />
            </div>
            <div className="grid items-start gap-6 xl:grid-cols-2">
              <BarList title="Số yêu cầu theo trạng thái"
                rows={RESCUE_STATUSES.map((k) => ({ key: k, label: RESCUE_STATUS_UI[k].label, value: s.requests.byStatus[k] }))} />
              <BarList title="Tần suất sử dụng dịch vụ" rows={s.serviceTypes.map((t) => ({ key: t.code, label: t.name, value: t.count }))} />
              <BarList title="Loại sự cố được báo"
                rows={s.incidentTypes.map((t) => ({ key: t.incidentType, label: INCIDENT_LABEL[t.incidentType] ?? t.incidentType, value: t.count }))} />
              <BarList title="Đơn vị cứu hộ theo trạng thái hồ sơ"
                rows={(['Approved', 'Pending', 'Rejected'] as const).map((k) => ({ key: k, label: APPROVAL_LABEL[k], value: s.companies[k] }))} />
            </div>
          </>
        )}
      </main>
    </AdminShell>
  );
}

function Tile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <section className={`${CARD} flex flex-col gap-1`}>
      <h2 className="text-label text-text-sub">{label}</h2>
      <p className="text-title tabular-nums">{value}</p>
      <p className="text-caption text-text-sub">{note}</p>
    </section>
  );
}

/** Thanh ngang một màu (một chuỗi số liệu nên không cần chú giải); nhãn, số và tỷ lệ luôn hiện bằng chữ – đọc được như một bảng. */
function BarList({ title, rows }: { title: string; rows: Row[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const total = rows.reduce((a, r) => a + r.value, 0);
  return (
    <section className={CARD}>
      <h2 className="mb-3 text-heading">{title}</h2>
      {rows.length === 0 ? <p className="text-body-sm text-text-sub">Chưa có dữ liệu.</p> : (
        <table className="w-full text-body-sm">
          <caption className="sr-only">{title}</caption>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} title={`${r.label}: ${r.value}`} className="h-9">
                <th scope="row" className="w-44 pr-3 text-left font-normal">{r.label}</th>
                <td aria-hidden>
                  <div className="h-3 rounded-r-[4px] bg-primary" style={{ width: `${(r.value / max) * 100}%`, minWidth: r.value ? 4 : 0 }} />
                </td>
                <td className="w-24 whitespace-nowrap pl-3 text-right tabular-nums">
                  {r.value} <span className="text-text-sub">({total ? Math.round((r.value / total) * 100) : 0}%)</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
