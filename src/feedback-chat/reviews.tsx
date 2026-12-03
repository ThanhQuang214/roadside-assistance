// UC06 Đánh giá chất lượng dịch vụ (M2) – ReviewForm ở S04, hộp thoại xem đánh giá công ty ở S03. Thiết kế: docs/design/M2-tuan3-danh-gia.md.
import { useEffect, useState, type FormEvent } from 'react';
import type { FieldError } from '../auth/auth-validation.ts';
import { apiFetch, type ApiError } from '../auth/session.tsx';
import { Alert } from '../shared/ui/feedback.tsx';
import { Button, CARD, TextAreaField } from '../shared/ui/form.tsx';
import { formatDateTime } from '../shared/ui/format.ts';
import { Modal } from '../shared/ui/modal.tsx';
import type { Review } from './review.api.ts';
import { MAX_COMMENT, validateReview } from './feedback-validation.ts';

const STAR_LABEL = ['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Rất tốt'];

/** Hiển thị số sao (chỉ đọc); luôn kèm nhãn chữ cho trình đọc màn hình. */
export function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${value}/5 sao`} className="whitespace-nowrap tracking-wide">
      <span className="text-warning">{'★'.repeat(value)}</span><span className="text-border">{'★'.repeat(5 - value)}</span>
    </span>
  );
}

/** Bước 2–4: chọn 1–5 sao + nhận xét; lỗi theo ô hiện dưới ô, lỗi khác (409, mạng) hiện banner và giữ dữ liệu. */
export function ReviewForm({ requestId, companyName, onDone }: { requestId: number; companyName: string; onDone: () => void }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [err, setErr] = useState<FieldError | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const body = { stars, comment: comment.trim() || undefined };
    const fieldErr = validateReview(body);
    setErr(fieldErr);
    if (fieldErr) return;
    setBusy(true);
    try {
      await apiFetch(`/rescue-requests/${requestId}/review`, { method: 'POST', body: JSON.stringify(body) });
      onDone();
    } catch (e) {
      setErr({ field: (e as ApiError).field ?? '', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className={`${CARD} flex flex-col gap-3`} aria-label="Đánh giá dịch vụ">
      <h2 className="text-heading">Đánh giá {companyName}</h2>
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-label">Chất lượng dịch vụ</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="flex size-12 cursor-pointer items-center justify-center rounded-control text-[32px] leading-none has-focus-visible:outline-2 has-focus-visible:outline-primary">
              <input type="radio" name="stars" className="sr-only" checked={stars === n} onChange={() => { setStars(n); setErr(null); }}
                aria-label={`${n} sao – ${STAR_LABEL[n]}`} />
              <span aria-hidden className={n <= stars ? 'text-warning' : 'text-border'}>★</span>
            </label>
          ))}
        </div>
        <p className="text-body-sm text-text-sub">{stars ? `${stars}/5 – ${STAR_LABEL[stars]}` : 'Chạm vào ngôi sao để chọn'}</p>
        {err?.field === 'stars' && <p className="text-body-sm text-danger">{err.message}</p>}
      </fieldset>
      <TextAreaField label="Nhận xét (không bắt buộc)" placeholder="VD: Đến đúng giờ, kỹ thuật viên nhiệt tình" maxLength={MAX_COMMENT}
        hint={`${comment.trim().length}/${MAX_COMMENT} ký tự`} value={comment} onChange={(e) => setComment(e.target.value)}
        error={err?.field === 'comment' ? err.message : undefined} />
      {err && !['stars', 'comment'].includes(err.field) && <Alert>{err.message}</Alert>}
      <Button block loading={busy} loadingText="Đang gửi đánh giá…">Gửi đánh giá</Button>
    </form>
  );
}

/** Danh sách đánh giá công khai của một công ty (đánh giá bị Admin ẩn không hiện). */
export function CompanyReviewsDialog({ companyId, companyName, onClose }: { companyId: number; companyName: string; onClose: () => void }) {
  const [items, setItems] = useState<Review[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    apiFetch(`/companies/${companyId}/reviews`).then((d) => setItems(d.items), (e) => setError(e.message));
  }, [companyId]);

  return (
    <Modal title={`Đánh giá · ${companyName}`} onClose={onClose}>
      {error && <Alert>{error}</Alert>}
      {!items && !error && <p className="text-text-sub">Đang tải…</p>}
      {items?.length === 0 && <p className="text-text-sub">Chưa có đánh giá nào.</p>}
      <ul className="flex max-h-96 flex-col overflow-y-auto">
        {items?.map((r) => (
          <li key={r.id} className="flex flex-col gap-1 border-b border-border py-3 last:border-0">
            <div className="flex items-center justify-between gap-2">
              <Stars value={r.stars} />
              <span className="text-caption text-text-sub">{formatDateTime(r.createdAt)}</span>
            </div>
            {r.comment && <p className="whitespace-pre-line text-body-sm">{r.comment}</p>}
            <span className="text-caption text-text-sub">{r.user.fullName}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-end"><Button variant="secondary" size="sm" onClick={onClose}>Đóng</Button></div>
    </Modal>
  );
}
