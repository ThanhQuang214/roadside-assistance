/**
 * State Pattern – vòng đời RescueRequest (báo cáo mục 3.4.2).
 *   Pending ─quote→ Pending ─approve→ Accepted ─start→ InProgress ─complete→ AwaitingPayment ─confirmPayment→ Completed
 *   Pending ─cancel→ Cancelled      Pending ─reject→ Rejected
 * Mỗi lớp State chỉ override thao tác được phép; mọi thao tác khác ném InvalidTransitionError (→ HTTP 409).
 * Kiểm tra dữ liệu đầu vào (ETA > 0, lý do không rỗng) do controller làm trước khi gọi (api-contract §1.4).
 */

import { journeyAt, type RescueEta } from '../rescue-eta.ts';

export const RESCUE_STATUSES = ['Pending', 'Accepted', 'InProgress', 'AwaitingPayment', 'Completed', 'Cancelled', 'Rejected'] as const;
export type RescueStatus = (typeof RESCUE_STATUSES)[number];
export type RescueAction = 'quote' | 'approve' | 'decline' | 'reject' | 'cancel' | 'start' | 'complete' | 'updateEta' | 'reportPayment' | 'confirmPayment' | 'review';

/** Nhãn tiếng Việt – dùng cho thông báo lỗi 409 và chip trạng thái (shared/ui/feedback.tsx). */
export const RESCUE_STATUS_LABEL: Record<RescueStatus, string> = {
  Pending: 'Chờ tiếp nhận', Accepted: 'Đã tiếp nhận', InProgress: 'Đang xử lý',
  AwaitingPayment: 'Chờ thanh toán', Completed: 'Hoàn tất', Cancelled: 'Đã hủy', Rejected: 'Bị từ chối',
};
const ACTION_LABEL: Record<RescueAction, string> = {
  quote: 'báo giá', approve: 'duyệt giá', decline: 'từ chối giá', reject: 'từ chối đơn', cancel: 'hủy yêu cầu', start: 'bắt đầu xử lý', complete: 'báo đã xử lý xong',
  updateEta: 'cập nhật ETA', reportPayment: 'báo đã trả tiền', confirmPayment: 'xác nhận thanh toán', review: 'đánh giá',
};

export class InvalidTransitionError extends Error {
  readonly code = 'INVALID_STATE_TRANSITION';
  readonly status: RescueStatus;
  readonly action: RescueAction;

  constructor(status: RescueStatus, action: RescueAction) {
    // UC05-4.1 / UC09-4.1: người dùng cần biết đơn đang ở trạng thái nào để hiểu vì sao bị chặn.
    super(`Không thể ${ACTION_LABEL[action]} vì đơn cứu hộ đang ở trạng thái "${RESCUE_STATUS_LABEL[status]}".`);
    this.status = status;
    this.action = action;
  }
}

/** Các trường của rescue_requests mà vòng đời được phép thay đổi. */
export interface RescueLifecycleData extends RescueEta {
  id: number;
  status: RescueStatus;
  userId: number;
  revision: number;
  paymentStatus: 'Unconfirmed' | 'Reported' | 'Paid' | null;
  quotedPrice: number | null;
  quotedAt: string | null;
  approvedBy: number | null;
  cancelReason: string | null;
  rejectReason: string | null;
  acceptedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  rejectedAt: string | null;
}

export interface RescueState {
  readonly status: RescueStatus;
  quote(ctx: RescueRequestContext, price: number, etaMinutes: number): void;
  approve(ctx: RescueRequestContext, userId: number, price: number): void;
  decline(ctx: RescueRequestContext): void;
  reject(ctx: RescueRequestContext, reason: string): void;
  cancel(ctx: RescueRequestContext, reason: string): void;
  start(ctx: RescueRequestContext): void;
  complete(ctx: RescueRequestContext): void;
  reportPayment(ctx: RescueRequestContext): void;
  confirmPayment(ctx: RescueRequestContext): void;
  updateEta(ctx: RescueRequestContext, etaMinutes: number): void;
  canReview(): boolean;
}

const now = () => new Date().toISOString();

abstract class BaseState implements RescueState {
  abstract readonly status: RescueStatus;
  quote(_ctx: RescueRequestContext, _price: number, _etaMinutes: number): void { throw this.deny('quote'); }
  approve(_ctx: RescueRequestContext, _userId: number, _price: number): void { throw this.deny('approve'); }
  decline(_ctx: RescueRequestContext): void { throw this.deny('decline'); }
  reject(_ctx: RescueRequestContext, _reason: string): void { throw this.deny('reject'); }
  cancel(_ctx: RescueRequestContext, _reason: string): void { throw this.deny('cancel'); }
  start(_ctx: RescueRequestContext): void { throw this.deny('start'); }
  complete(_ctx: RescueRequestContext): void { throw this.deny('complete'); }
  reportPayment(_ctx: RescueRequestContext): void { throw this.deny('reportPayment'); }
  confirmPayment(_ctx: RescueRequestContext): void { throw this.deny('confirmPayment'); }
  updateEta(_ctx: RescueRequestContext, _etaMinutes: number): void { throw this.deny('updateEta'); }
  canReview(): boolean { return false; }
  protected deny(action: RescueAction): InvalidTransitionError {
    return new InvalidTransitionError(this.status, action);
  }
}

export class PendingState extends BaseState {
  readonly status = 'Pending';
  override quote(ctx: RescueRequestContext, price: number, etaMinutes: number): void {
    if (ctx.data.quotedPrice !== null) throw this.deny('quote');
    ctx.data.quotedAt = now();
    ctx.data.quotedPrice = price;
    ctx.data.etaMinutes = etaMinutes;
  }
  override approve(ctx: RescueRequestContext, userId: number, price: number): void {
    if (ctx.data.userId !== userId || !ctx.data.quotedAt || ctx.data.quotedPrice !== price) throw this.deny('approve');
    ctx.data.approvedBy = userId;
    ctx.data.acceptedAt = now();
    ctx.transitionTo('Accepted');
  }
  override decline(ctx: RescueRequestContext): void {
    if (ctx.data.quotedPrice === null) throw this.deny('decline');
    this.cancel(ctx, 'Không đồng ý giá');
  }
  override reject(ctx: RescueRequestContext, reason: string): void {
    ctx.data.rejectReason = reason;
    ctx.data.rejectedAt = now();
    ctx.transitionTo('Rejected');
  }
  override cancel(ctx: RescueRequestContext, reason: string): void {
    ctx.data.cancelReason = reason;
    ctx.data.cancelledAt = now();
    ctx.transitionTo('Cancelled');
  }
}

export class AcceptedState extends BaseState {
  readonly status = 'Accepted';
  override start(ctx: RescueRequestContext): void {
    const d = ctx.data;
    if (d.quotedPrice === null || !d.quotedAt || !d.acceptedAt || d.approvedBy !== d.userId) throw this.deny('start');
    ctx.data.startedAt = now();
    ctx.transitionTo('InProgress');
  }
  override updateEta(ctx: RescueRequestContext, etaMinutes: number): void {
    ctx.data.etaMinutes = etaMinutes;
  }
}

export class InProgressState extends BaseState {
  readonly status = 'InProgress';
  override complete(ctx: RescueRequestContext): void {
    ctx.data.paymentStatus = 'Unconfirmed';
    ctx.transitionTo('AwaitingPayment');
  }
  override updateEta(ctx: RescueRequestContext, etaMinutes: number): void {
    const time = Date.now();
    const journey = journeyAt(ctx.data, time);
    if (journey) {
      ctx.data.etaProgress = journey.progress;
      ctx.data.etaUpdatedAt = new Date(time).toISOString();
    }
    ctx.data.etaMinutes = etaMinutes;
  }
}

export class AwaitingPaymentState extends BaseState {
  readonly status = 'AwaitingPayment';
  override reportPayment(ctx: RescueRequestContext): void {
    ctx.data.paymentStatus = 'Reported';
  }
  override confirmPayment(ctx: RescueRequestContext): void {
    ctx.data.paymentStatus = 'Paid';
    ctx.data.completedAt = now();
    ctx.transitionTo('Completed');
  }
}

export class CompletedState extends BaseState {
  readonly status = 'Completed';
  override canReview(): boolean { return true; }
}

export class CancelledState extends BaseState {
  readonly status = 'Cancelled';
}

export class RejectedState extends BaseState {
  readonly status = 'Rejected';
}

// Các State không giữ dữ liệu riêng nên dùng chung 1 instance (Flyweight).
const STATES: Record<RescueStatus, RescueState> = {
  Pending: new PendingState(),
  Accepted: new AcceptedState(),
  InProgress: new InProgressState(),
  AwaitingPayment: new AwaitingPaymentState(),
  Completed: new CompletedState(),
  Cancelled: new CancelledState(),
  Rejected: new RejectedState(),
};

/** Context của State Pattern: controller chỉ gọi các method này, không tự gán status. */
export class RescueRequestContext {
  readonly data: RescueLifecycleData;
  private state: RescueState;

  constructor(data: RescueLifecycleData) {
    if (!(data.status in STATES)) throw new Error(`Trạng thái không hợp lệ: ${data.status}`);
    this.data = { ...data };
    this.state = STATES[data.status];
  }

  get status(): RescueStatus { return this.state.status; }

  /** Chỉ các lớp State gọi. */
  transitionTo(status: RescueStatus): void {
    this.state = STATES[status];
    this.data.status = status;
  }

  quote(price: number, etaMinutes: number): void { this.state.quote(this, price, etaMinutes); }
  approve(userId: number, price: number): void { this.state.approve(this, userId, price); }
  decline(): void { this.state.decline(this); }
  reject(reason: string): void { this.state.reject(this, reason); }
  cancel(reason: string): void { this.state.cancel(this, reason); }
  start(): void { this.state.start(this); }
  complete(): void { this.state.complete(this); }
  reportPayment(): void { this.state.reportPayment(this); }
  confirmPayment(): void { this.state.confirmPayment(this); }
  updateEta(etaMinutes: number): void { this.state.updateEta(this, etaMinutes); }
  canReview(): boolean { return this.state.canReview(); }
}
