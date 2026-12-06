import type { DatabaseSync } from 'node:sqlite';
import { RescueRequestContext, type RescueLifecycleData, type RescueStatus } from './rescue-request-state.ts';

/** Đọc đơn thành RescueRequestContext; null nếu không tồn tại. */
export function loadRescueRequest(db: DatabaseSync, id: number): RescueRequestContext | null {
  const row = db.prepare(`
    SELECT id, status, revision, user_id AS userId, quoted_price AS quotedPrice, quoted_at AS quotedAt, approved_by AS approvedBy,
           eta_minutes AS etaMinutes, cancel_reason AS cancelReason, reject_reason AS rejectReason,
           accepted_at AS acceptedAt, started_at AS startedAt, completed_at AS completedAt,
           cancelled_at AS cancelledAt, rejected_at AS rejectedAt
    FROM rescue_requests WHERE id = ?`).get(id);
  return row ? new RescueRequestContext(row as unknown as RescueLifecycleData) : null;
}

/**
 * Lưu kết quả chuyển trạng thái. Chỉ ghi khi DB vẫn đang ở `expectedStatus` (optimistic lock),
 * và cùng revision vì báo giá vẫn giữ Pending.
 * @returns false nếu trạng thái đã bị người khác đổi → controller trả 409 và client tải lại đơn.
 */
export function saveRescueRequest(db: DatabaseSync, ctx: RescueRequestContext, expectedStatus: RescueStatus): boolean {
  const d = ctx.data;
  const result = db.prepare(`
    UPDATE rescue_requests
    SET status = ?, revision = revision + 1, payment_status = COALESCE(payment_status, ?),
        quoted_price = ?, quoted_at = ?, approved_by = ?, eta_minutes = ?, cancel_reason = ?, reject_reason = ?,
        accepted_at = ?, started_at = ?, completed_at = ?, cancelled_at = ?, rejected_at = ?,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE id = ? AND status = ? AND revision = ?`).run(
    d.status, d.status === 'Completed' ? 'Unconfirmed' : null,
    d.quotedPrice, d.quotedAt, d.approvedBy, d.etaMinutes, d.cancelReason, d.rejectReason,
    d.acceptedAt, d.startedAt, d.completedAt, d.cancelledAt, d.rejectedAt,
    d.id, expectedStatus, d.revision,
  );
  return result.changes === 1;
}
