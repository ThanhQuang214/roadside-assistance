import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../db.ts';
import { InvalidTransitionError, RESCUE_STATUSES, RescueRequestContext, type RescueStatus } from './rescue-request-state.ts';
import { loadRescueRequest, saveRescueRequest } from './rescue-request-store.ts';

const ctxAt = (status: RescueStatus) => new RescueRequestContext({
  etaProgress: 0, etaUpdatedAt: null,
  id: 1, userId: 1, revision: 0, status, paymentStatus: status === 'AwaitingPayment' ? 'Unconfirmed' : status === 'Completed' ? 'Paid' : null,
  quotedPrice: status === 'Pending' ? null : 150000, quotedAt: status === 'Pending' ? null : '2026-01-01',
  approvedBy: status === 'Pending' ? null : 1, etaMinutes: null, cancelReason: null, rejectReason: null,
  acceptedAt: status === 'Pending' ? null : '2026-01-01', startedAt: null, completedAt: null, cancelledAt: null, rejectedAt: null,
});

const ACTIONS = {
  quote: (c: RescueRequestContext) => c.quote(150000, 15),
  approve: (c: RescueRequestContext) => c.approve(1, 150000),
  decline: (c: RescueRequestContext) => c.decline(),
  reject: (c: RescueRequestContext) => c.reject('Hết xe'),
  cancel: (c: RescueRequestContext) => c.cancel('Đã tự sửa được'),
  start: (c: RescueRequestContext) => c.start(),
  complete: (c: RescueRequestContext) => c.complete(),
  reportPayment: (c: RescueRequestContext) => c.reportPayment(),
  confirmPayment: (c: RescueRequestContext) => c.confirmPayment(),
  updateEta: (c: RescueRequestContext) => c.updateEta(20),
};

// Bảng chuyển trạng thái hợp lệ – phải khớp api-contract.md §2.
const ALLOWED: Record<RescueStatus, Partial<Record<keyof typeof ACTIONS, RescueStatus>>> = {
  Pending: { quote: 'Pending', reject: 'Rejected', cancel: 'Cancelled' },
  Accepted: { start: 'InProgress', updateEta: 'Accepted' },
  InProgress: { complete: 'AwaitingPayment', updateEta: 'InProgress' },
  AwaitingPayment: { reportPayment: 'AwaitingPayment', confirmPayment: 'Completed' },
  Completed: {},
  Cancelled: {},
  Rejected: {},
};

test('mọi cặp (trạng thái, hành động) đúng bảng chuyển trạng thái', () => {
  for (const status of RESCUE_STATUSES) {
    for (const [action, run] of Object.entries(ACTIONS)) {
      const ctx = ctxAt(status);
      const expected = ALLOWED[status][action as keyof typeof ACTIONS];
      if (expected) {
        run(ctx);
        assert.equal(ctx.status, expected, `${status}.${action}`);
        assert.equal(ctx.data.status, expected);
      } else {
        assert.throws(() => run(ctx), InvalidTransitionError, `${status}.${action} phải bị chặn`);
        assert.equal(ctx.status, status, 'bị chặn thì không đổi trạng thái');
      }
    }
  }
});

test('luồng chính ghi đủ ETA, lý do và mốc thời gian', () => {
  const ctx = ctxAt('Pending');
  ctx.quote(150000, 15);
  assert.throws(() => ctx.start(), InvalidTransitionError);
  assert.throws(() => ctx.approve(2, 150000), InvalidTransitionError);
  ctx.approve(1, 150000);
  ctx.updateEta(25);
  ctx.start();
  ctx.complete();
  assert.deepEqual([ctx.status, ctx.data.paymentStatus, ctx.data.completedAt, ctx.canReview()], ['AwaitingPayment', 'Unconfirmed', null, false]);
  ctx.reportPayment();
  assert.deepEqual([ctx.status, ctx.data.paymentStatus, ctx.data.completedAt, ctx.canReview()], ['AwaitingPayment', 'Reported', null, false]);
  ctx.confirmPayment();
  assert.equal(ctx.data.paymentStatus, 'Paid');
  assert.equal(ctx.data.etaMinutes, 25);
  assert.ok(ctx.data.acceptedAt && ctx.data.startedAt && ctx.data.completedAt);
  assert.equal(ctx.canReview(), true);

  const cancelled = ctxAt('Pending');
  cancelled.cancel('Đã tự sửa được');
  assert.equal(cancelled.data.cancelReason, 'Đã tự sửa được');
  assert.ok(cancelled.data.cancelledAt);
  assert.equal(cancelled.canReview(), false);
});

test('không sửa object dữ liệu truyền vào constructor', () => {
  const data = ctxAt('Pending').data;
  new RescueRequestContext(data).quote(150000, 10);
  assert.equal(data.quotedPrice, null);
  assert.equal(data.status, 'Pending');
});

test('trạng thái lạ từ DB bị từ chối', () => {
  assert.throws(() => ctxAt('Done' as RescueStatus));
});

function createRequestDb() {
  const db = openDb(':memory:');
  db.exec(`
    INSERT INTO users (id, email, phone, password_hash, full_name, role) VALUES
      (1, 'u@test.vn', '0900000001', 'x', 'Người dùng', 'USER'),
      (2, 'c@test.vn', '0900000002', 'x', 'Công ty', 'COMPANY');
    INSERT INTO rescue_companies (id, user_id, name, phone, address, license_number, license_file_url,
      station_lat, station_lng, service_radius_km, approval_status)
      VALUES (1, 2, 'Cứu hộ A', '0900000002', 'Hà Nội', 'GP-01', '/f.pdf', 21.0, 105.8, 20, 'Approved');
    INSERT INTO rescue_services (id, company_id, service_type_id, name, base_price) VALUES (1, 1, 2, 'Vá lốp', 150000);
    INSERT INTO rescue_requests (id, user_id, company_id, service_id, vehicle_type_id, lat, lng, description, contact_phone)
      VALUES (1, 1, 1, 1, 1, 21.01, 105.81, 'Xe bị thủng lốp trước', '0900000001');
  `);

  return db;
}

test('SQLite chặn đơn thiếu duyệt giá và xác nhận khi chưa xử lý xong', t => {
  const db = createRequestDb();
  t.after(() => db.close());
  for (const status of ['Accepted', 'InProgress', 'AwaitingPayment', 'Completed']) {
    assert.throws(() => db.prepare('UPDATE rescue_requests SET status = ?').run(status), /CHECK constraint failed/);
  }
  for (const invalid of [
    'quoted_price = 100000',
    "payment_status = 'Paid'",
    'completed_at = created_at',
    "status = 'Accepted', quoted_price = 100000, quoted_at = created_at, eta_minutes = 5, approved_by = 2, accepted_at = created_at",
  ]) {
    assert.throws(() => db.exec(`UPDATE rescue_requests SET ${invalid}`), /CHECK constraint failed/);
  }
  assert.equal(loadRescueRequest(db, 1)!.status, 'Pending');
});

test('SQLite: chờ tiền chưa có completed_at, Paid và Completed phải ghi cùng nhau đúng một lần', t => {
  const db = createRequestDb();
  t.after(() => db.close());
  db.exec(`UPDATE rescue_requests SET status = 'AwaitingPayment', payment_status = 'Unconfirmed',
    quoted_price = 150000, quoted_at = created_at, eta_minutes = 15, approved_by = user_id, accepted_at = created_at`);
  for (const invalid of [
    "payment_status = 'Paid'", 'payment_status = NULL', 'completed_at = created_at',
    "status = 'Completed', completed_at = created_at", "status = 'Completed', payment_status = 'Paid'",
    "status = 'Completed', payment_status = NULL, completed_at = created_at",
  ]) assert.throws(() => db.exec(`UPDATE rescue_requests SET ${invalid}`), /CHECK constraint failed/);
  const stale = loadRescueRequest(db, 1)!;
  const company = loadRescueRequest(db, 1)!;
  company.confirmPayment();
  assert.equal(saveRescueRequest(db, company, 'AwaitingPayment'), true);
  stale.reportPayment();
  assert.equal(saveRescueRequest(db, stale, 'AwaitingPayment'), false);
  const paid = loadRescueRequest(db, 1)!;
  assert.deepEqual([paid.status, paid.data.paymentStatus, paid.data.completedAt], ['Completed', 'Paid', company.data.completedAt]);
});

test('DB: hủy và duyệt cùng lúc – chỉ một bên thắng (UC05-4.1, UC09-4.1)', t => {
  const db = createRequestDb();
  t.after(() => db.close());
  const initial = loadRescueRequest(db, 1)!;
  const stale = loadRescueRequest(db, 1)!;
  initial.quote(150000, 15);
  assert.equal(saveRescueRequest(db, initial, 'Pending'), true);
  stale.quote(200000, 10);
  assert.equal(saveRescueRequest(db, stale, 'Pending'), false);
  const userSide = loadRescueRequest(db, 1)!;
  const approval = loadRescueRequest(db, 1)!;

  approval.approve(1, 150000);
  assert.equal(saveRescueRequest(db, approval, 'Pending'), true);

  userSide.cancel('Đã tự sửa được'); // bản trong bộ nhớ vẫn là Pending nên state cho phép
  assert.equal(saveRescueRequest(db, userSide, 'Pending'), false, 'DB đã Accepted → phải thua');

  const fresh = loadRescueRequest(db, 1)!;
  assert.equal(fresh.status, 'Accepted');
  assert.equal(fresh.data.etaMinutes, 15);
  assert.equal(fresh.data.cancelReason, null);
  assert.throws(() => fresh.cancel('x'), InvalidTransitionError);
  assert.equal(loadRescueRequest(db, 999), null);
});
