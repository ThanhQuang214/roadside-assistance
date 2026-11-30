// UC04 Theo dõi + UC05 Hủy yêu cầu – RescueDetailView, màn hình S04 (docs/design/M2-tuan2-yeu-cau-cuu-ho.md §3).
// Tuần 3: đánh giá khi Hoàn tất (UC06 – M2), khung chat theo mã đơn (UC07 – M4).
import { useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { apiFetch, type ApiError } from '../auth/session.tsx';
import { Alert, RescueStatusChip, useToast } from '../shared/ui/feedback.tsx';
import { Button, CARD, InfoRow, buttonClass } from '../shared/ui/form.tsx';
import { formatDateTime, formatTime, formatVnd } from '../shared/ui/format.ts';
import { MarkersMap } from '../shared/ui/map.tsx';
import { ConfirmDialog } from '../shared/ui/modal.tsx';
import { usePolling } from '../shared/ui/use-polling.ts';
import { INCIDENT_LABEL, URGENCY_LABEL } from '../matching-ai/incident-types.ts';
import { ChatPanel } from '../feedback-chat/ChatPanel.tsx';
import { ReviewForm } from '../feedback-chat/reviews.tsx';
import type { RescueRequest } from './rescue-store.ts';
import { PaymentPanel } from './PaymentPanel.tsx';
import { ACTIVE_STATUSES } from './rescue-validation.ts';

const CANCEL_REASONS = ['Đã tự khắc phục được', 'Đã tìm được cứu hộ khác', 'Chờ quá lâu', 'Gửi nhầm thông tin'];

export default function TrackRequestPage() {
  const { id } = useParams();
  return <RequestDetail key={id} id={id!} />;
}

function RequestDetail({ id }: { id: string }) {
  const location = useLocation();
  const [req, setReq] = useState<RescueRequest | null>(null);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [toast, showToast] = useToast();
  const [justCreated] = useState(() => !!location.state?.created);

  const [busy, setBusy] = useState(false);
  const [decision, setDecision] = useState<'approve' | 'decline' | null>(null);
  const sequence = useRef(0);
  const base = `/rescue-requests/${id}`;
  function show(next: RescueRequest) {
    setReq(prev => prev && prev.revision > next.revision ? prev : next);
  }
  async function load() {
    const ticket = ++sequence.current;
    try {
      const { request } = await apiFetch<{ request: RescueRequest }>(base);
      if (ticket !== sequence.current) return;
      show(request);
      setLoadError('');
    } catch (e) {
      if (ticket === sequence.current) setLoadError((e as Error).message);
    }
  }
  const watch = !req || ACTIVE_STATUSES.includes(req.status) || (req.status === 'Completed' && req.paymentStatus !== 'Paid');
  usePolling(load, watch ? 5000 : null, [id]);

  async function act(path: string, method: 'POST' | 'PUT', message: string, body?: object) {
    setBusy(true);
    try {
      const { request } = await apiFetch(`${base}/${path}`, { method, body: JSON.stringify(body) });
      sequence.current++;
      show(request);
      setLoadError('');
      setError('');
      showToast(message);
    } catch (e) {
      if ((e as ApiError).field === 'reason') throw e;
      setError((e as Error).message);
      await load();
    } finally {
      setBusy(false);
    }
    setCancelling(false);
    setDecision(null);
  }

  if (!req) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
        <Link to="/" className="text-body-sm text-primary">← Trang chính</Link>
        {loadError
          ? <Alert action={<Button size="sm" variant="secondary" onClick={load}>Thử lại</Button>}>{loadError}</Alert>
          : <p className="text-text-sub">Đang tải…</p>}
      </main>
    );
  }

  const c = req.company;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <Link to="/" className="text-body-sm text-primary">← Trang chính</Link>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-title">Yêu cầu #{req.id}</h1>
        <RescueStatusChip status={req.status} quoted={req.quotedPrice != null} />
      </div>
      {justCreated && req.quotedPrice == null && req.status === 'Pending' && <Alert tone="success">Đã gửi yêu cầu cứu hộ tới {c.name}.</Alert>}
      {error && <Alert>{error}</Alert>}
      {loadError && (
        <Alert tone="warning" action={<Button size="sm" variant="secondary" onClick={load}>Thử lại</Button>}>
          Chưa cập nhật được trạng thái mới nhất: {loadError}
        </Alert>
      )}

      <StatusPanel req={req} />
      {req.status === 'Pending' && req.quotedPrice != null && (
        <section className={`${CARD} flex flex-col gap-3`} aria-label="Báo giá cứu hộ">
          <h2 className="text-heading">Báo giá của {c.name}</h2>
          <p className="text-title text-primary">{formatVnd(req.quotedPrice)}</p>
          <p>Đã gồm phụ phí. Dự kiến đến sau {req.etaMinutes} phút kể từ khi bạn duyệt.</p>
          <Button disabled={busy} onClick={() => setDecision('approve')}>Duyệt giá</Button>
          <Button variant="secondary" disabled={busy} onClick={() => setDecision('decline')}>Từ chối giá</Button>
          {decision && <ConfirmDialog danger={decision === 'decline'}
            title={decision === 'approve' ? 'Duyệt tổng giá cứu hộ?' : 'Từ chối giá và hủy đơn?'}
            message={decision === 'approve' ? `Tổng giá cố định là ${formatVnd(req.quotedPrice)}. Công ty có thể lên đường sau khi bạn duyệt.`
              : 'Đơn sẽ bị hủy với lý do không đồng ý giá. Bạn có thể tìm đơn vị khác.'}
            confirmLabel={decision === 'approve' ? 'Đồng ý giá' : 'Từ chối và hủy đơn'}
            onClose={() => setDecision(null)}
            onConfirm={() => decision === 'approve'
              ? act('approve-quote', 'POST', 'Đã duyệt giá cứu hộ', { price: req.quotedPrice })
              : act('decline-quote', 'POST', 'Đã hủy đơn vì không đồng ý giá')} />}
        </section>
      )}
      {req.status === 'Completed' && <>
        <PaymentPanel request={req} busy={busy} onConfirm={() => act('payment', 'PUT', 'Đã ghi nhận xác nhận của bạn')} />
        {req.serviceReceived ? <Alert tone="success">Bạn đã nhận dịch vụ.</Alert>
          : <Button variant="secondary" disabled={busy} onClick={() => act('service-received', 'PUT', 'Cảm ơn bạn đã phản hồi')}>Đã nhận dịch vụ</Button>}
      </>}
      {ACTIVE_STATUSES.includes(req.status) && (
        <Link to={`/guide${req.classification && req.classification.incidentType !== 'OTHER' ? `#${req.classification.incidentType}` : ''}`}
          className="text-body-sm font-medium text-primary">Trong lúc chờ: xem cẩm nang tự xử lý an toàn →</Link>
      )}
      {req.status === 'Completed' && (req.reviewed
        ? <Alert tone="info">Bạn đã đánh giá đơn này. Cảm ơn góp ý của bạn!</Alert>
        : <ReviewForm requestId={req.id} companyName={c.name} onDone={() => { showToast('Đã gửi đánh giá. Cảm ơn bạn!'); load(); }} />)}

      <MarkersMap height={220} markers={[
        { id: 'incident', lat: req.lat, lng: req.lng, label: 'Vị trí sự cố', tone: 'danger' },
        { id: 'station', lat: c.stationLat, lng: c.stationLng, label: `Trạm ${c.name}`, tone: 'primary' },
      ]} />

      <section className={CARD} aria-label="Đơn vị cứu hộ">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold">{c.name}</p>
            <p className="text-body-sm text-text-sub">{req.service.name}</p>
          </div>
          <a href={`tel:${c.phone}`} className={buttonClass('secondary', 'sm')}>Gọi {c.phone}</a>
        </div>
        <dl className="mt-2 text-body-sm">
          {req.status !== 'Completed' && <InfoRow label={req.approvedBy ? 'Tổng giá đã duyệt' : 'Giá niêm yết ước tính'}
            value={formatVnd(req.approvedBy ? req.quotedPrice : req.estimatedPrice)} />}
          <InfoRow label="Khoảng cách từ trạm" value={req.distanceKm == null ? '–' : `${req.distanceKm} km`} />
        </dl>
      </section>

      <ChatPanel key={req.id} requestId={req.id} otherName={c.name} canSend={ACTIVE_STATUSES.includes(req.status)} />

      <section className={CARD} aria-label="Thông tin sự cố">
        <h2 className="mb-2 text-heading">Thông tin sự cố</h2>
        <dl className="text-body-sm">
          <InfoRow label="Phương tiện" value={req.vehicleType.name} />
          {req.classification && (
            <InfoRow label="Phân loại" value={`${INCIDENT_LABEL[req.classification.incidentType]} · khẩn cấp ${URGENCY_LABEL[req.classification.urgency]}${req.classification.source === 'MANUAL' ? ' (tự chọn)' : ''}`} />
          )}
          {req.address && <InfoRow label="Địa chỉ" value={req.address} />}
          <InfoRow label="Điện thoại liên hệ" value={req.contactPhone} />
          <InfoRow label="Gửi lúc" value={formatDateTime(req.createdAt)} />
          {req.acceptedAt && <InfoRow label="Tiếp nhận lúc" value={formatDateTime(req.acceptedAt)} />}
          {req.startedAt && <InfoRow label="Bắt đầu xử lý" value={formatDateTime(req.startedAt)} />}
          {req.completedAt && <InfoRow label="Hoàn tất lúc" value={formatDateTime(req.completedAt)} />}
        </dl>
        <p className="mt-2 whitespace-pre-line text-body-sm">{req.description}</p>
        {req.photoUrl && <img src={req.photoUrl} alt="Ảnh hiện trường" className="mt-2 max-h-60 w-full rounded-control border border-border object-cover" />}
      </section>

      {req.status === 'Pending' && <Button variant="danger" block disabled={busy} onClick={() => setCancelling(true)}>Hủy yêu cầu</Button>}
      {(req.status === 'Rejected' || req.status === 'Cancelled') && <Link to={`/requests/new?from=${req.id}`} className={`${buttonClass()} w-full`}>Tìm đơn vị cứu hộ khác</Link>}

      {cancelling && req.status === 'Pending' && (
        <ConfirmDialog title="Hủy yêu cầu cứu hộ" danger confirmLabel="Xác nhận hủy" reasonLabel="Lý do hủy" reasonOptions={CANCEL_REASONS}
          message="Bạn có thể hủy trước khi duyệt giá. Công ty cứu hộ sẽ thấy lý do hủy."
          onConfirm={reason => act('cancel', 'POST', 'Đã hủy yêu cầu cứu hộ', { reason })} onClose={() => setCancelling(false)} />
      )}
      {toast}
    </main>
  );
}

/** Thông điệp chính theo trạng thái; ETA nổi bật khi đội cứu hộ đang tới (UC04, UC09-5a). */
function StatusPanel({ req }: { req: RescueRequest }) {
  switch (req.status) {
    case 'Pending':
      if (req.quotedPrice != null) return <Alert tone="warning">Công ty chỉ lên đường khi bạn duyệt giá. Báo giá không tự hết hạn.</Alert>;
      return <Alert tone="warning">Đang chờ {req.company.name} báo giá. Trang tự cập nhật mỗi 5 giây.</Alert>;
    case 'Accepted':
    case 'InProgress':
      return (
        <section className={`${CARD} flex items-center justify-between gap-3 border-primary`} aria-live="polite">
          <div>
            <p className="text-body-sm text-text-sub">{req.status === 'Accepted' ? 'Đã duyệt giá, chờ công ty lên đường' : 'Đội cứu hộ đang xử lý'}</p>
            <p className="text-title text-primary">~{req.etaMinutes} phút</p>
          </div>
          <p className="text-right text-caption text-text-sub">ETA cập nhật<br />lúc {formatTime(req.updatedAt)}</p>
        </section>
      );
    case 'Completed':
      return <Alert tone="success">Yêu cầu đã hoàn tất lúc {formatDateTime(req.completedAt)}. Cảm ơn bạn đã sử dụng dịch vụ.</Alert>;
    case 'Cancelled':
      return <Alert tone="info">Bạn đã hủy yêu cầu. Lý do: {req.cancelReason}</Alert>;
    case 'Rejected':
      return <Alert>{req.quotedAt ? 'Công ty đã rút báo giá.' : 'Đơn vị cứu hộ đã từ chối.'} Lý do: {req.rejectReason}</Alert>;
  }
}
