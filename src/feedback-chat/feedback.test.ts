import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { errorHandler } from '../shared/http.ts';
import { getDb } from '../shared/db.ts';
import { signToken } from '../auth/auth-middleware.ts';
import type { Role } from '../auth/auth-validation.ts';
import { adminRouter } from '../company-management/admin.api.ts';
import { reviewRouter } from './review.api.ts';
import { chatRouter } from './chat.api.ts';
import { rescueRouter } from '../rescue-request/rescue-request.api.ts';

process.env.DB_PATH = ':memory:';

const app = express();
app.use(express.json());
app.use('/api', reviewRouter);
app.use('/api', chatRouter);
app.use('/api/admin', adminRouter);
app.use('/api/rescue-requests', rescueRouter);
app.use(errorHandler);
const server = app.listen(0);
after(() => server.close());

async function call(method: string, path: string, token: string, body?: unknown) {
  const r = await fetch(`http://localhost:${(server.address() as AddressInfo).port}/api${path}`, {
    method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: r.status, body: r.status === 204 ? null : await r.json() as any };
}

let seq = 0;
function makeUser(role: Role) {
  const id = Number(getDb().prepare(`INSERT INTO users (email, phone, password_hash, full_name, role) VALUES (?, '0900000000', 'x', ?, ?)`)
    .run(`f${++seq}@test.vn`, `Người ${seq}`, role).lastInsertRowid);
  return { id, token: signToken(id, role) };
}
function makeCompany(status = 'Approved') {
  const u = makeUser('COMPANY');
  const db = getDb();
  const companyId = Number(db.prepare(`INSERT INTO rescue_companies (user_id, name, phone, address, license_number, license_file_url,
    station_lat, station_lng, service_radius_km, approval_status) VALUES (?, ?, '0241234567', 'HN', 'GP', '/f', 21.0375, 105.8542, 20, ?)`)
    .run(u.id, `Cứu hộ ${seq}`, status).lastInsertRowid);
  const serviceId = Number(db.prepare(`INSERT INTO rescue_services (company_id, service_type_id, name, base_price) VALUES (?, 2, 'Vá lốp', 150000)`)
    .run(companyId).lastInsertRowid);
  return { ...u, companyId, serviceId };
}
function makeRequest(userId: number, c: { companyId: number; serviceId: number }, status = 'Completed', incidentType = 'FLAT_TIRE') {
  const approved = ['Accepted', 'InProgress', 'AwaitingPayment', 'Completed'].includes(status);
  const at = approved ? new Date().toISOString() : null;
  const id = Number(getDb().prepare(`INSERT INTO rescue_requests (user_id, company_id, service_id, vehicle_type_id, lat, lng, description,
    contact_phone, status, quoted_price, quoted_at, eta_minutes, approved_by, accepted_at, payment_status, completed_at)
    VALUES (?, ?, ?, 1, 21.03, 105.85, 'Xe máy bị thủng lốp sau', '0912345678', ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(userId, c.companyId, c.serviceId, status, approved ? 150000 : null, at, approved ? 15 : null,
      approved ? userId : null, at, status === 'Completed' ? 'Paid' : status === 'AwaitingPayment' ? 'Unconfirmed' : null,
      status === 'Completed' ? at : null).lastInsertRowid);
  getDb().prepare(`INSERT INTO incident_classifications (request_id, incident_type, urgency, source) VALUES (?, ?, 'MEDIUM', 'AI')`).run(id, incidentType);
  return id;
}
const rating = (companyId: number) =>
  ({ ...getDb().prepare('SELECT rating_avg AS avg, rating_count AS n FROM rescue_companies WHERE id = ?').get(companyId) });

const admin = makeUser('ADMIN');

test('UC12 GET /admin/stats: đếm theo trạng thái, tỷ lệ hoàn thành, tần suất dịch vụ/sự cố; chỉ ADMIN', async () => {
  const empty = (await call('GET', '/admin/stats', admin.token)).body;
  assert.deepEqual([empty.requests.total, empty.requests.completionRate, empty.reviews.total, empty.reviews.averageStars], [0, null, 0, null]);

  const u = makeUser('USER');
  const c = makeCompany();
  makeCompany('Pending');
  for (const s of ['Completed', 'Completed', 'Completed', 'Cancelled', 'Pending', 'AwaitingPayment']) makeRequest(u.id, c, s);
  makeRequest(u.id, c, 'Rejected', 'ACCIDENT');
  const r = await call('GET', '/admin/stats', admin.token);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.requests, {
    total: 7, completionRate: 0.6, byStatus: { Pending: 1, Accepted: 0, InProgress: 0, AwaitingPayment: 1, Completed: 3, Cancelled: 1, Rejected: 1 },
  });
  assert.deepEqual(r.body.serviceTypes[0], { code: 'TIRE', name: 'Vá / thay lốp', count: 7 });
  assert.equal(r.body.serviceTypes.length, 6, 'đủ 6 loại dịch vụ, kể cả loại chưa có đơn');
  assert.deepEqual(r.body.incidentTypes, [{ incidentType: 'FLAT_TIRE', count: 6 }, { incidentType: 'ACCIDENT', count: 1 }]);
  assert.deepEqual(r.body.companies, { Pending: 1, Approved: 1, Rejected: 0 });
  assert.equal((await call('GET', '/admin/stats', u.token)).status, 403);
});

test('UC06 đánh giá: chỉ chủ đơn, chỉ khi Hoàn tất, 1 lần/đơn; cập nhật điểm trung bình công ty', async () => {
  const u = makeUser('USER');
  const other = makeUser('USER');
  const c = makeCompany();
  const done1 = makeRequest(u.id, c);
  const done2 = makeRequest(u.id, c);
  const pending = makeRequest(u.id, c, 'InProgress');

  const notDone = await call('POST', `/rescue-requests/${pending}/review`, u.token, { stars: 5 });
  assert.deepEqual([notDone.status, notDone.body.error.code], [409, 'INVALID_STATE_TRANSITION']);
  assert.match(notDone.body.error.message, /Đang xử lý/);
  const waiting = makeRequest(u.id, c, 'AwaitingPayment');
  assert.equal((await call('POST', `/rescue-requests/${waiting}/review`, u.token, { stars: 5 })).status, 409);
  assert.equal((await call('POST', `/rescue-requests/${done1}/review`, other.token, { stars: 5 })).status, 404, 'đơn của người khác');
  assert.equal((await call('POST', `/rescue-requests/${done1}/review`, c.token, { stars: 5 })).status, 403, 'công ty không đánh giá');
  assert.equal((await call('POST', `/rescue-requests/${done1}/review`, u.token, { stars: 6 })).body.error.details.field, 'stars');
  assert.equal((await call('POST', `/rescue-requests/${done1}/review`, u.token, { stars: '5' })).body.error.details.field, 'stars');
  assert.equal((await call('POST', `/rescue-requests/${done1}/review`, u.token, { stars: 4, comment: 'x'.repeat(501) })).body.error.details.field, 'comment');
  assert.deepEqual(rating(c.companyId), { avg: null, n: 0 });

  const r1 = await call('POST', `/rescue-requests/${done1}/review`, u.token, { stars: 5, comment: '  Đến nhanh, nhiệt tình  ' });
  assert.equal(r1.status, 201);
  const { id: _id, createdAt: _at, user, company, ...review } = r1.body.review;
  assert.deepEqual(review, { requestId: done1, stars: 5, comment: 'Đến nhanh, nhiệt tình', isHidden: false });
  assert.deepEqual([user.id, company.id], [u.id, c.companyId]);
  assert.equal((await call('POST', `/rescue-requests/${done1}/review`, u.token, { stars: 1 })).body.error.code, 'CONFLICT');
  await call('POST', `/rescue-requests/${done2}/review`, u.token, { stars: 2, comment: '' });
  assert.deepEqual(rating(c.companyId), { avg: 3.5, n: 2 });

  const list = await call('GET', `/companies/${c.companyId}/reviews`, other.token);
  assert.deepEqual(list.body.items.map((r: any) => [r.stars, r.comment]), [[2, null], [5, 'Đến nhanh, nhiệt tình']]);
  assert.equal((await call('GET', '/companies/99999/reviews', other.token)).status, 404);
});

test('UC11 kiểm duyệt: ẩn/hiện, xóa đánh giá → tính lại điểm; người thường không thấy đánh giá ẩn', async () => {
  const u = makeUser('USER');
  const c = makeCompany();
  const ids: number[] = [];
  for (const stars of [5, 1, 4]) {
    const reqId = makeRequest(u.id, c);
    ids.push((await call('POST', `/rescue-requests/${reqId}/review`, u.token, { stars })).body.review.id);
  }
  assert.deepEqual(rating(c.companyId), { avg: 10 / 3, n: 3 });

  const hidden = await call('PATCH', `/admin/reviews/${ids[1]}`, admin.token, { isHidden: true });
  assert.deepEqual([hidden.status, hidden.body.review.isHidden], [200, true]);
  assert.deepEqual(rating(c.companyId), { avg: 4.5, n: 2 });
  assert.equal((await call('GET', `/companies/${c.companyId}/reviews`, u.token)).body.items.length, 2);
  assert.equal((await call('GET', `/companies/${c.companyId}/reviews`, admin.token)).body.items.length, 3);
  assert.ok((await call('GET', '/admin/reviews?isHidden=true', admin.token)).body.items.some((r: any) => r.id === ids[1]));
  assert.ok(!(await call('GET', '/admin/reviews?isHidden=false', admin.token)).body.items.some((r: any) => r.id === ids[1]));
  assert.equal((await call('GET', '/admin/reviews?isHidden=maybe', admin.token)).status, 400);

  assert.equal((await call('PATCH', `/admin/reviews/${ids[1]}`, admin.token, { isHidden: 'yes' })).body.error.details.field, 'isHidden');
  assert.equal((await call('PATCH', '/admin/reviews/99999', admin.token, { isHidden: true })).status, 404);
  assert.equal((await call('DELETE', `/admin/reviews/${ids[0]}`, admin.token)).status, 204);
  assert.deepEqual(rating(c.companyId), { avg: 4, n: 1 });
  assert.equal((await call('DELETE', `/admin/reviews/${ids[0]}`, admin.token)).status, 404);
  await call('PATCH', `/admin/reviews/${ids[2]}`, admin.token, { isHidden: true });
  assert.deepEqual(rating(c.companyId), { avg: null, n: 0 }, 'hết đánh giá hiển thị → về "chưa có đánh giá"');
  assert.equal((await call('DELETE', `/admin/reviews/${ids[2]}`, u.token)).status, 403);
});

test('Đánh giá đã xóa vẫn đánh dấu đơn đã đánh giá và không thể gửi lại', async () => {
  const u = makeUser('USER');
  const c = makeCompany();
  const requestId = makeRequest(u.id, c);
  const path = `/rescue-requests/${requestId}/review`;
  const created = await call('POST', path, u.token, { stars: 5, comment: 'Đánh giá cần xóa' });
  assert.equal(created.status, 201);
  assert.equal((await call('DELETE', `/admin/reviews/${created.body.review.id}`, admin.token)).status, 204);
  assert.equal((await call('GET', `/rescue-requests/${requestId}`, u.token)).body.request.reviewed, true);
  assert.equal((await call('POST', path, u.token, { stars: 1 })).status, 409);
  assert.equal((await call('GET', `/companies/${c.companyId}/reviews`, u.token)).body.items.length, 0);
  assert.deepEqual(rating(c.companyId), { avg: null, n: 0 });
  assert.equal(getDb().prepare('SELECT COUNT(*) AS n FROM reviews WHERE request_id = ?').get(requestId)!.n, 0);
});

test('UC07 chat: hai bên của đơn gửi/nhận theo afterId, đánh dấu đã đọc; người ngoài 404; đơn kết thúc chỉ xem', async () => {
  const u = makeUser('USER');
  const c = makeCompany();
  const stranger = makeCompany();
  const reqId = makeRequest(u.id, c, 'Accepted');
  const path = `/rescue-requests/${reqId}/messages`;

  const m1 = await call('POST', path, u.token, { content: '  Tôi đứng cạnh cây xăng  ' });
  assert.equal(m1.status, 201);
  assert.deepEqual([m1.body.message.content, m1.body.message.senderUserId, m1.body.message.readAt], ['Tôi đứng cạnh cây xăng', u.id, null]);
  const m2 = (await call('POST', path, c.token, { content: '10 phút nữa đội tới' })).body.message;

  const forCompany = await call('GET', path, c.token);
  assert.deepEqual(forCompany.body.items.map((m: any) => m.content), ['Tôi đứng cạnh cây xăng', '10 phút nữa đội tới']);
  assert.ok(getDb().prepare('SELECT read_at FROM messages WHERE id = ?').get(m1.body.message.id)!.read_at, 'công ty đã đọc tin của khách');
  assert.equal(getDb().prepare('SELECT read_at FROM messages WHERE id = ?').get(m2.id)!.read_at, null, 'tin của chính mình không bị đánh dấu');
  assert.deepEqual((await call('GET', `${path}?afterId=${m1.body.message.id}`, u.token)).body.items.map((m: any) => m.id), [m2.id]);

  assert.equal((await call('GET', path, stranger.token)).status, 404);
  assert.equal((await call('POST', path, makeUser('USER').token, { content: 'hi' })).status, 404);
  assert.equal((await call('GET', path, admin.token)).status, 403);
  assert.equal((await call('GET', `${path}?afterId=-1`, u.token)).body.error.details.field, 'afterId');
  assert.equal((await call('POST', path, u.token, { content: '   ' })).body.error.details.field, 'content');
  assert.equal((await call('POST', path, u.token, { content: 'x'.repeat(1001) })).body.error.details.field, 'content');

  getDb().prepare("UPDATE rescue_requests SET status = 'AwaitingPayment', payment_status = 'Reported' WHERE id = ?").run(reqId);
  assert.equal((await call('POST', path, u.token, { content: 'Nhờ kiểm tra lại chuyển khoản' })).status, 201);
  getDb().prepare("UPDATE rescue_requests SET status = 'Completed', payment_status = 'Paid', completed_at = created_at WHERE id = ?").run(reqId);
  assert.equal((await call('POST', path, u.token, { content: 'Cảm ơn' })).body.error.code, 'CONFLICT');
  assert.equal((await call('GET', path, u.token)).body.items.length, 3);
});

test('UC07 Đã xem: cập nhật mốc qua polling rỗng, giới hạn theo người gửi và đơn', async () => {
  const user = makeUser('USER');
  const company = makeCompany();
  const path = `/rescue-requests/${makeRequest(user.id, company, 'Accepted')}/messages`;
  const otherPath = `/rescue-requests/${makeRequest(user.id, company, 'Accepted')}/messages`;
  const sent = (await call('POST', path, user.token, { content: 'Tôi đang đợi' })).body.message;
  const other = (await call('POST', otherPath, user.token, { content: 'Tin của đơn khác' })).body.message;
  const poll = `${path}?afterId=${sent.id}`;

  await call('GET', otherPath, company.token);
  assert.deepEqual((await call('GET', poll, user.token)).body, { items: [], lastReadOutgoingId: null });
  assert.deepEqual((await call('GET', `${otherPath}?afterId=${other.id}`, user.token)).body,
    { items: [], lastReadOutgoingId: other.id });

  const viewed = await call('GET', path, company.token);
  assert.ok(viewed.body.items[0].readAt);
  assert.equal(viewed.body.lastReadOutgoingId, null);
  assert.deepEqual((await call('GET', poll, user.token)).body, { items: [], lastReadOutgoingId: sent.id });
});
