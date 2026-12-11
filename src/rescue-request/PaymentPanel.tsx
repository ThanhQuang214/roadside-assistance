import { useState } from 'react';
import { Button, CARD } from '../shared/ui/form.tsx';
import { formatVnd } from '../shared/ui/format.ts';
import { Modal } from '../shared/ui/modal.tsx';
import type { PaymentRequest } from './rescue-store.ts';
import { PAYMENT_LABEL } from './rescue-validation.ts';

/** Hai bên cùng xem một tổng giá. Quyền xác nhận thực tế do máy chủ kiểm tra. */
export function PaymentPanel({ request, company = false, busy, onConfirm }: {
  request: PaymentRequest; company?: boolean; busy: boolean; onConfirm: () => Promise<unknown>;
}) {
  const [asking, setAsking] = useState(false);
  const { paymentStatus, quotedPrice } = request;
  const canConfirm = paymentStatus === 'Unconfirmed' || (company && paymentStatus === 'Reported');
  const label = company ? 'Đã nhận đủ tiền' : 'Đã trả tiền';
  return (
    <section className={`${CARD} flex flex-col gap-3`} aria-label="Thanh toán">
      <h3 className="text-label">Tổng giá đã duyệt</h3>
      <p className="text-title">{formatVnd(quotedPrice)}</p>
      <p role="status" className="font-medium text-primary">{PAYMENT_LABEL[paymentStatus]}</p>
      {canConfirm && <>
        <p className="text-body-sm text-text-sub">Hai bên giao nhận tiền trực tiếp. Chỉ xác nhận sau khi {company ? 'nhận đủ' : 'đã trả'} tiền.</p>
        <Button disabled={busy} onClick={() => setAsking(true)}>{label}</Button>
        {asking && <Modal title={company ? 'Đã nhận đủ tiền cứu hộ?' : 'Bạn đã trả tiền cứu hộ?'} onClose={() => setAsking(false)}>
          <p className="mb-4">{company ? 'Xác nhận đã nhận đủ tiền sẽ hoàn tất đơn cứu hộ.' : 'Đơn chỉ hoàn tất khi công ty xác nhận đã nhận đủ tiền.'}</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => setAsking(false)}>Chưa</Button>
            <Button loading={busy} onClick={async () => { setAsking(false); await onConfirm(); }}>Xác nhận</Button>
          </div>
        </Modal>}
      </>}
    </section>
  );
}
