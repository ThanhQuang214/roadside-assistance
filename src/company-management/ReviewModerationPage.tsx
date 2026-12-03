// UC11 Kiểm duyệt nội dung đánh giá – ReviewModerationView, màn hình AD-03 /admin/reviews (docs/design/M3-tuan3-thong-ke-kiem-duyet.md).
import { useEffect, useState } from 'react';
import { apiFetch } from '../auth/session.tsx';
import { Alert, StatusChip, useToast } from '../shared/ui/feedback.tsx';
import { Button, SelectField } from '../shared/ui/form.tsx';
import { formatDateTime } from '../shared/ui/format.ts';
import { ConfirmDialog } from '../shared/ui/modal.tsx';
import { Stars } from '../feedback-chat/reviews.tsx';
import type { Review } from '../feedback-chat/review.api.ts';
import { AdminShell } from './AdminShell.tsx';

const TH = 'px-4 py-3 font-medium';

export default function ReviewModerationPage() {
  const [filter, setFilter] = useState<'' | 'false' | 'true'>('');
  const [items, setItems] = useState<Review[] | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const [toast, showToast] = useToast();

  async function load() {
    try {
      setItems((await apiFetch(`/admin/reviews${filter ? `?isHidden=${filter}` : ''}`)).items);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => { load(); }, [filter]);

  /** Ẩn / hiện lại (đảo ngược được). Lỗi (vd. đánh giá vừa bị Admin khác xóa – 404) → banner + tải lại danh sách. */
  async function toggleHidden(r: Review) {
    setBusyId(r.id);
    try {
      await apiFetch(`/admin/reviews/${r.id}`, { method: 'PATCH', body: JSON.stringify({ isHidden: !r.isHidden }) });
      showToast(r.isHidden ? `Đã hiện lại đánh giá #${r.id}` : `Đã ẩn đánh giá #${r.id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
      load();
    }
  }

  async function remove() {
    const r = deleting!;
    try {
      await apiFetch(`/admin/reviews/${r.id}`, { method: 'DELETE' });
      showToast(`Đã xóa đánh giá #${r.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
    setDeleting(null);
    load();
  }

  return (
    <AdminShell>
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-title">Kiểm duyệt đánh giá</h1>
          <div className="w-56">
            <SelectField label="Hiển thị" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="">Tất cả</option>
              <option value="false">Đang hiển thị</option>
              <option value="true">Đã ẩn</option>
            </SelectField>
          </div>
        </div>
        <p className="text-body-sm text-text-sub">Ẩn hoặc xóa đánh giá vi phạm (ngôn từ xúc phạm, quảng cáo, thông tin sai sự thật). Điểm trung bình của công ty chỉ tính các đánh giá đang hiển thị.</p>
        {error && <Alert action={<Button size="sm" variant="secondary" onClick={() => { setError(''); load(); }}>Tải lại</Button>}>{error}</Alert>}

        <div className="overflow-x-auto rounded-card border border-border bg-surface">
          <table className="w-full text-left text-body-sm">
            <thead className="text-text-sub">
              <tr className="border-b border-border">
                <th className={TH}>Mã</th><th className={TH}>Công ty</th><th className={TH}>Khách hàng</th><th className={TH}>Đánh giá</th>
                <th className={TH}>Nhận xét</th><th className={TH}>Ngày gửi</th><th className={TH}>Trạng thái</th><th className={TH}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items?.map((r) => (
                <tr key={r.id} className="h-12 border-b border-border align-top last:border-0">
                  <td className="px-4 py-3 text-text-sub">#{r.id}</td>
                  <td className="px-4 py-3">{r.company.name}</td>
                  <td className="px-4 py-3">{r.user.fullName}<br /><span className="text-caption text-text-sub">Đơn #{r.requestId}</span></td>
                  <td className="px-4 py-3"><Stars value={r.stars} /></td>
                  <td className="max-w-sm whitespace-pre-line px-4 py-3">{r.comment ?? <span className="text-text-sub">(không có nhận xét)</span>}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDateTime(r.createdAt)}</td>
                  <td className="px-4 py-3"><StatusChip tone={r.isHidden ? 'closed' : 'completed'}>{r.isHidden ? 'Đã ẩn' : 'Hiển thị'}</StatusChip></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" loading={busyId === r.id} onClick={() => toggleHidden(r)}>{r.isHidden ? 'Hiện lại' : 'Ẩn'}</Button>
                      <Button size="sm" variant="danger" disabled={busyId === r.id} onClick={() => setDeleting(r)}>Xóa</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items?.length === 0 && <p className="p-6 text-center text-text-sub">Không có đánh giá nào.</p>}
          {!items && !error && <p className="p-6 text-center text-text-sub">Đang tải…</p>}
        </div>
      </main>

      {deleting && (
        <ConfirmDialog title={`Xóa đánh giá #${deleting.id}`} danger confirmLabel="Xóa vĩnh viễn"
          message={<>Đánh giá {deleting.stars}★ của <b>{deleting.user.fullName}</b> cho <b>{deleting.company.name}</b> sẽ bị xóa và không thể khôi phục. Điểm trung bình của công ty được tính lại.</>}
          onConfirm={remove} onClose={() => setDeleting(null)} />
      )}
      {toast}
    </AdminShell>
  );
}
