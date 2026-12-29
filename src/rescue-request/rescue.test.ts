import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createServer } from 'node:http';
import express from 'express';
import { errorHandler } from '../shared/http.ts';
import { getDb } from '../shared/db.ts';
import { signToken } from '../auth/auth-middleware.ts';
import type { Role } from '../auth/auth-validation.ts';
import { rescueRouter } from './rescue-request.api.ts';
import { dispatchRouter } from './rescue-dispatch.api.ts';
import { getEtaEstimator } from '../matching-ai/maps-subsystem.ts';
import { matchingAiRouter } from '../matching-ai/matching.api.ts';
import { adminRouter } from '../company-management/admin.api.ts';

process.env.DB_PATH = ':memory:';
process.env.MAPS_PROVIDER = 'offline';

const app = express();
app.use(express.json());
app.use('/api/admin', adminRouter);
app.use('/api', matchingAiRouter);
app.use('/api/rescue-requests', rescueRouter);
app.use('/api/rescue-requests', dispatchRouter);
app.use((_req, res) => { res.status(404).json({ error: { code: 'NOT_FOUND' } }); });
app.use(errorHandler);
const server = app.listen(0);
after(() => server.close());

async function api(method: string, path: string, token: string, body?: unknown) {
  const r = await fetch(`http://localhost:${(server.address() as AddressInfo).port}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: r.status, body: await r.json() as any };
}

const call = (method: string, path: string, token: string, body?: unknown) =>
  api(method, `/rescue-requests${path}`, token, body);
const setLocked = (admin: string, id: number, isLocked = true) =>
  api('PATCH', `/admin/users/${id}`, admin, { isLocked });
const matches = async (token: string) =>
  (await api('GET', '/matching/companies?lat=21.0285&lng=105.8542&serviceTypeCode=TIRE', token)).body.items;

let seq = 0;
function makeUser(role: Role) {
  const id = Number(getDb().prepare(`INSERT INTO users (email, phone, password_hash, full_name, role) VALUES (?, '0900000000', 'x', ?, ?)`)
    .run(`u${++seq}@test.vn`, `Người ${seq}`, role).lastInsertRowid);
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

const body = (c: { companyId: number; serviceId: number }) => ({
  companyId: c.companyId, serviceId: c.serviceId, vehicleTypeCode: 'MOTORBIKE', lat: 21.0285, lng: 105.8542, address: ' Hồ Gươm ',
  description: 'Xe máy bị thủng lốp sau, không đi tiếp được', contactPhone: '0912345678', photoUrl: '/api/uploads/abc-1.jpg',
  classification: { incidentType: 'FLAT_TIRE', urgency: 'MEDIUM', confidence: null, source: 'MANUAL' },
});

test('UC03 tạo đơn: server tính lại khoảng cách/giá, lưu phân loại; dữ liệu sai báo đúng trường', async () => {
  const user = makeUser('USER');
  const c = makeCompany();
  const r = await call('POST', '', user.token, { ...body(c), estimatedPrice: 1 });
  assert.equal(r.status, 201);
  const req = r.body.request;
  assert.equal(req.status, 'Pending');
  assert.equal(req.address, 'Hồ Gươm');
  assert.equal(req.estimatedPrice, 150000);
  assert.equal(req.distanceKm, 1.3); // offline: 1.0007 km chim bay × 1.3
  assert.deepEqual(req.vehicleType, { code: 'MOTORBIKE', name: 'Xe máy' });
  assert.deepEqual(req.service, { id: c.serviceId, name: 'Vá lốp', serviceTypeCode: 'TIRE' });
  assert.deepEqual(req.classification, { incidentType: 'FLAT_TIRE', urgency: 'MEDIUM', confidence: null, source: 'MANUAL' });
  assert.deepEqual([req.paymentStatus, req.reviewed, req.etaMinutes, req.user.id], [null, false, null, user.id]);
  assert.equal(getDb().prepare('SELECT suggested_service_type_id AS s FROM incident_classifications WHERE request_id = ?').get(req.id)!.s, 2);

  const field = async (patch: object) => (await call('POST', '', user.token, { ...body(c), ...patch })).body.error?.details.field;
  assert.equal(await field({ lat: 50 }), 'lat');
  assert.equal(await field({ description: 'ngắn' }), 'description');
  assert.equal(await field({ contactPhone: '123' }), 'contactPhone');
  assert.equal(await field({ vehicleTypeCode: 'PLANE' }), 'vehicleTypeCode');
  assert.equal(await field({ photoUrl: 'https://evil.example/x.jpg' }), 'photoUrl');
  assert.equal(await field({ classification: { incidentType: 'X', urgency: 'LOW', source: 'AI' } }), 'classification');
  assert.equal(await field({ serviceId: makeCompany().serviceId }), 'serviceId', 'gói của công ty khác');
  assert.equal(await field({ lat: 10.7769, lng: 106.7009 }), 'serviceId', 'ngoài phạm vi phục vụ');
  const pending = makeCompany('Pending');
  assert.equal(await field({ companyId: pending.companyId, serviceId: pending.serviceId }), 'serviceId', 'công ty chưa duyệt');
  getDb().prepare('UPDATE rescue_services SET is_active = 0 WHERE id = ?').run(c.serviceId);
  assert.equal(await field({}), 'serviceId', 'gói ngừng cung cấp');
  assert.equal((await call('POST', '', c.token, body(c))).status, 403, 'chỉ USER tạo đơn');
});

test('UC03: kiểm tra lại công ty và giá khi chờ bản đồ, tránh lưu đơn không còn hợp lệ', async (t) => {
  const user = makeUser('USER');
  const company = makeCompany();
  const db = getDb();
  const setLock = db.prepare('UPDATE users SET is_locked = ? WHERE id = ?');
  const create = () => call('POST', '', user.token, body(company));
  setLock.run(1, company.id);
  assert.equal((await create()).body.error.details.field, 'serviceId');
  setLock.run(0, company.id);

  const estimate = t.mock.method(getEtaEstimator(), 'estimate', async () => {
    setLock.run(1, company.id);
    return { distanceKm: 1, etaMinutes: 10 };
  });
  assert.equal((await create()).status, 400);
  setLock.run(0, company.id);
  estimate.mock.mockImplementation(async () => {
    db.prepare('UPDATE rescue_services SET base_price = 210000 WHERE id = ?').run(company.serviceId);
    return { distanceKm: 1, etaMinutes: 10 };
  });
  assert.equal((await create()).status, 409);
  assert.equal(db.prepare('SELECT id FROM rescue_requests WHERE company_id = ?').get(company.companyId), undefined);
  estimate.mock.restore();
  assert.equal((await create()).body.request.estimatedPrice, 210000);
});

test('E2E UC03 → UC09 → UC15: báo giá → duyệt → bắt đầu → cập nhật ETA → chờ thanh toán → hoàn tất', async () => {
  const user = makeUser('USER');
  const c = makeCompany();
  const { id } = (await call('POST', '', user.token, body(c))).body.request;

  const list = await call('GET', '?status=Pending', c.token);
  assert.deepEqual(list.body.items.map((x: any) => x.id), [id]);
  assert.equal((await call('GET', `/${id}`, c.token)).body.request.contactPhone, '0912345678');

  assert.equal((await call('POST', `/${id}/quote`, c.token, { etaMinutes: 0 })).body.error.details.field, 'etaMinutes', 'UC09-4.2');
  assert.equal((await call('POST', `/${id}/complete`, c.token, {})).status, 409, 'UC09-5.1 Pending → AwaitingPayment bị chặn');
  const quote = await call('POST', `/${id}/quote`, c.token, { price: 180000, etaMinutes: 25 });
  assert.equal(quote.body.request.status, 'Pending');
  assert.ok(quote.body.request.quotedAt);
  assert.equal(quote.body.request.acceptedAt, null);
  assert.equal((await call('POST', `/${id}/start`, c.token)).status, 409);
  const accepted = await call('POST', `/${id}/approve-quote`, user.token, { price: 180000 });
  assert.equal(accepted.body.request.approvedBy, user.id);
  getDb().prepare('UPDATE rescue_services SET base_price = 220000 WHERE id = ?').run(c.serviceId);
  assert.deepEqual([accepted.body.request.status, accepted.body.request.etaMinutes], ['Accepted', 25]);

  const cancel = await call('POST', `/${id}/cancel`, user.token, { reason: 'Đã tự sửa được' });
  assert.equal(cancel.status, 409, 'UC05-4.1 công ty đã nhận → không hủy được');
  assert.equal(cancel.body.error.code, 'INVALID_STATE_TRANSITION');
  assert.match(cancel.body.error.message, /Đã tiếp nhận/);

  assert.equal((await call('POST', `/${id}/start`, c.token)).body.request.status, 'InProgress');
  assert.equal((await call('PATCH', `/${id}/eta`, c.token, { etaMinutes: 10 })).body.request.etaMinutes, 10);
  for (const invalid of [{ payment: { amount: 180000, method: 'CASH' } }, { amount: 0 }, { note: '' }, { method: 'CASH' }]) {
    assert.equal((await call('POST', `/${id}/complete`, c.token, invalid)).status, 400);
    assert.equal((await call('PUT', `/${id}/payment`, c.token, invalid)).status, 400);
  }
  assert.equal((await call('PUT', `/${id}/payment`, c.token)).status, 409);
  const done = await call('POST', `/${id}/complete`, c.token, {});
  assert.equal(done.body.request.paymentStatus, 'Unconfirmed');
  assert.equal(done.body.request.status, 'AwaitingPayment');
  assert.equal(done.body.request.completedAt, null);
  assert.equal('serviceReceived' in done.body.request, false);
  assert.equal((await call('GET', '?status=AwaitingPayment', c.token)).body.items[0].id, id);
  assert.equal((await call('PUT', `/${id}/payment`, user.token)).body.request.paymentStatus, 'Reported');
  const paid = await call('PUT', `/${id}/payment`, c.token);
  assert.equal(paid.body.request.paymentStatus, 'Paid');
  assert.equal((await call('PUT', `/${id}/payment`, c.token, {amount: 1})).status, 400);

  const seen = (await call('GET', `/${id}`, user.token)).body.request;
  assert.ok(seen.acceptedAt && seen.startedAt && seen.completedAt);
  assert.deepEqual([seen.status, seen.paymentStatus, seen.quotedPrice, seen.estimatedPrice], ['Completed', 'Paid', 180000, 150000]);
  assert.equal((await call('PATCH', `/${id}/eta`, c.token, { etaMinutes: 5 })).status, 409);
});

test('UC05 hủy khi Pending; UC09-3a từ chối; UC09-4.1 công ty thao tác trên đơn đã hủy → 409', async () => {
  const user = makeUser('USER');
  const c = makeCompany();
  const a = (await call('POST', '', user.token, body(c))).body.request.id;
  const b = (await call('POST', '', user.token, body(c))).body.request.id;

  assert.equal((await call('POST', `/${a}/cancel`, user.token, { reason: ' ' })).body.error.details.field, 'reason');
  const cancelled = (await call('POST', `/${a}/cancel`, user.token, { reason: 'Đã tự sửa được' })).body.request;
  assert.deepEqual([cancelled.status, cancelled.cancelReason], ['Cancelled', 'Đã tự sửa được']);
  const late = await call('POST', `/${a}/quote`, c.token, { price: 150000, etaMinutes: 15 });
  assert.equal(late.status, 409);
  assert.match(late.body.error.message, /Đã hủy/);

  const rejected = (await call('POST', `/${b}/reject`, c.token, { reason: 'Hết xe' })).body.request;
  assert.deepEqual([rejected.status, rejected.rejectReason], ['Rejected', 'Hết xe']);
  assert.deepEqual((await call('GET', '', user.token)).body.items.map((x: any) => x.id), [b, a], 'mới nhất trước');
});

test('Phân quyền: người khác / công ty khác → 404; công ty chưa duyệt → 403; trạng thái lọc sai → 400', async () => {
  const user = makeUser('USER');
  const c = makeCompany();
  const { id } = (await call('POST', '', user.token, body(c))).body.request;
  const stranger = makeUser('USER');
  const otherCompany = makeCompany();

  assert.equal((await call('GET', `/${id}`, stranger.token)).status, 404);
  assert.equal((await call('POST', `/${id}/cancel`, stranger.token, { reason: 'x' })).status, 404);
  assert.equal((await call('GET', `/${id}`, otherCompany.token)).status, 404);
  assert.equal((await call('POST', `/${id}/quote`, otherCompany.token, { price: 150000, etaMinutes: 10 })).status, 404);
  assert.deepEqual((await call('GET', '', otherCompany.token)).body.items, []);
  assert.equal((await call('POST', `/${id}/quote`, user.token, { etaMinutes: 10 })).status, 403, 'USER không nhận đơn');
  assert.equal((await call('POST', `/${id}/cancel`, c.token, { reason: 'x' })).status, 403, 'COMPANY không hủy thay khách');
  assert.equal((await call('GET', '', makeCompany('Pending').token)).body.error.code, 'COMPANY_NOT_APPROVED');
  assert.equal((await call('GET', '', makeUser('ADMIN').token)).status, 403);
  assert.equal((await call('GET', '?status=Done', user.token)).body.error.details.field, 'status');
  assert.equal((await call('GET', '/abc', user.token)).status, 404);
});

async function pendingQuote() {
  const user = makeUser('USER'), c = makeCompany();
  const { id } = (await call('POST', '', user.token, body(c))).body.request;
  const post = (path: string, data?: unknown, token = user.token) => call('POST', `/${id}/${path}`, token, data);
  const read = async () => (await call('GET', `/${id}`, user.token)).body.request;
  const quote = async () => {
    const r = await post('quote', { price: 150000, etaMinutes: 15 }, c.token);
    assert.equal(r.status, 200);
    return r.body.request;
  };
  const approve = () => post('approve-quote', { price: 150000 });
  const complete = async () => {
    await quote();
    assert.equal((await approve()).status, 200);
    assert.equal((await post('start', {}, c.token)).status, 200);
    assert.equal((await post('complete', {}, c.token)).status, 200);
  };
  return { user, c, id, post, read, quote, approve, complete };
}

test('S04 và C-02 chỉ lấy một tuyến OSRM cho đúng đơn, không gọi lại khi sửa ETA', async t => {
  const { id, user, c, quote, approve, post } = await pendingQuote();
  const path = `/${id}/route`;
  const get = (token: string) => call('GET', path, token);
  const calls: string[] = [];
  const osrm = createServer((req, res) => {
    calls.push(req.url!);
    res.end(JSON.stringify({ code: 'Ok', routes: [{ geometry: {
      type: 'LineString', coordinates: [[105.8542, 21.0375], [105.85, 21.03], [105.8542, 21.0285]],
    } }] }));
  }).listen(0);
  const original = process.env.OSRM_URL;
  t.after(() => {
    osrm.close();
    process.env.MAPS_PROVIDER = 'offline';
    if (original === undefined) delete process.env.OSRM_URL;
    else process.env.OSRM_URL = original;
  });
  process.env.OSRM_URL = `http://localhost:${(osrm.address() as AddressInfo).port}`;
  process.env.MAPS_PROVIDER = 'osrm';
  await quote();
  await approve();
  assert.deepEqual((await get(user.token)).body, { points: null });
  await post('start', {}, c.token);
  assert.equal((await get(makeUser('USER').token)).status, 404);
  assert.equal((await get(makeCompany().token)).status, 404);
  assert.equal((await get(makeUser('ADMIN').token)).status, 403);
  assert.equal(calls.length, 0);
  const [customer, team] = await Promise.all([get(user.token), get(c.token)]);
  assert.deepEqual(customer.body.points, [
    { lat: 21.0375, lng: 105.8542 }, { lat: 21.03, lng: 105.85 }, { lat: 21.0285, lng: 105.8542 },
  ]);
  assert.deepEqual(team, customer);
  assert.equal((await call('PATCH', `/${id}/eta`, c.token, { etaMinutes: 6 })).status, 200);
  assert.deepEqual(await get(c.token), customer);
  assert.deepEqual(calls, ['/route/v1/driving/105.8542,21.0375;105.8542,21.0285?overview=full&geometries=geojson&steps=false']);
  process.env.MAPS_PROVIDER = 'offline';
  assert.deepEqual((await get(user.token)).body, { points: null });
  await post('complete', {}, c.token);
  process.env.MAPS_PROVIDER = 'osrm';
  assert.deepEqual((await get(c.token)).body, { points: null });
});

test('UC09 đổi ETA theo thời gian còn lại, giữ tiến độ qua nhiều lần sửa và đọc lại ở hai phía', async t => {
  const { id, c, post, read, quote, approve } = await pendingQuote();
  await quote();
  await approve();
  const change = async (etaMinutes: number) => {
    const r = await call('PATCH', `/${id}/eta`, c.token, { etaMinutes });
    assert.equal(r.status, 200);
    assert.deepEqual(await read(), r.body.request);
    return r.body.request;
  };
  const waiting = await change(5);
  assert.deepEqual([waiting.etaUpdatedAt, waiting.etaProgress, waiting.startedAt], [null, 0, null]);
  const { startedAt } = (await post('start', {}, c.token)).body.request;
  const start = Date.parse(startedAt);
  const clock = t.mock.method(Date, 'now', () => start + 120_000);
  const slower = await change(10);
  assert.equal(slower.etaProgress, 0.4);
  assert.equal(Date.parse(slower.etaUpdatedAt), start + 120_000);
  clock.mock.mockImplementation(() => start + 420_000);
  const faster = await change(1);
  assert.equal(faster.etaProgress, 0.7);
  assert.equal(faster.startedAt, startedAt);
  assert.equal(faster.etaMinutes, 1);
  assert.equal(faster.status, 'InProgress');
  const other = (await call('GET', '', c.token)).body.items.find((r: any) => r.id === id);
  assert.deepEqual(other, faster);
});

test('S04 → S03: đổi công ty sau khi từ chối/rút giá, giữ sự cố và duyệt lại trên đơn mới', async () => {
  for (const withdraw of [false, true]) {
    const { user, c, id, post, read, quote } = await pendingQuote();
    await quote();
    if (withdraw) await post('reject', { reason: 'Hết xe' }, c.token);
    else await post('decline-quote');
    const old = await read();
    assert.equal(old.status, withdraw ? 'Rejected' : 'Cancelled');
    assert.equal((await call('GET', `/${id}`, makeUser('USER').token)).status, 404);

    const next = makeCompany();
    getDb().prepare('UPDATE rescue_services SET base_price = 210000 WHERE id = ?').run(next.serviceId);
    const choice = (await matches(user.token)).find((x: { companyId: number }) => x.companyId === next.companyId);
    assert.equal(choice.price, 210000);
    const { lat, lng, address, description, contactPhone, photoUrl, classification } = old;
    const incident = { lat, lng, address, description, contactPhone, photoUrl, classification };
    const created = await call('POST', '', user.token, {
      ...incident, vehicleTypeCode: old.vehicleType.code, companyId: choice.companyId, serviceId: choice.serviceId,
    });
    assert.equal(created.status, 201);
    const fresh = (await call('GET', `/${created.body.request.id}`, user.token)).body.request;
    assert.notEqual(fresh.id, id);
    for (const [key, value] of Object.entries(incident)) assert.deepEqual(fresh[key], value, key);
    assert.deepEqual(fresh.vehicleType, old.vehicleType);
    assert.equal(fresh.service.serviceTypeCode, old.service.serviceTypeCode);
    assert.deepEqual([fresh.status, fresh.user.id, fresh.company.id, fresh.service.id, fresh.estimatedPrice],
      ['Pending', user.id, next.companyId, next.serviceId, 210000]);
    for (const field of ['quotedPrice', 'quotedAt', 'approvedBy', 'acceptedAt', 'etaMinutes', 'paymentStatus', 'cancelReason', 'rejectReason']) {
      assert.equal(fresh[field], null, field);
    }
    assert.equal((await call('POST', `/${fresh.id}/approve-quote`, user.token, { price: old.quotedPrice })).status, 409);
    assert.equal((await call('POST', `/${fresh.id}/quote`, next.token, { price: 230000, etaMinutes: 30 })).status, 200);
    assert.equal((await call('POST', `/${fresh.id}/start`, next.token)).status, 409);
    assert.equal((await call('POST', `/${fresh.id}/approve-quote`, user.token, { price: 230000 })).body.request.status, 'Accepted');
    assert.deepEqual(await read(), old);
  }
});

test('UC13: chặn khóa đến khi nhận đủ tiền, kể cả hai bước chờ duyệt và chờ xác nhận', async () => {
  const admin = makeUser('ADMIN').token;
  const { c, id, user, post, read, quote, approve } = await pendingQuote();
  assert.notEqual(c.id, c.companyId);
  async function blocked(status: string) {
    const before = await read();
    assert.equal(before.status, status);
    const result = await setLocked(admin, c.id);
    assert.equal(result.status, 409);
    assert.equal(result.body.error.code, 'CONFLICT');
    assert.match(result.body.error.message, /còn đơn/);
    assert.equal(getDb().prepare('SELECT is_locked FROM users WHERE id = ?').get(c.id)!.is_locked, 0);
    assert.deepEqual(await read(), before);
  }
  await blocked('Pending');
  await quote();
  await blocked('Pending');
  assert.equal((await approve()).status, 200);
  await blocked('Accepted');
  assert.equal((await post('start', {}, c.token)).status, 200);
  await blocked('InProgress');
  assert.equal((await post('complete', {}, c.token)).status, 200);
  await blocked('AwaitingPayment');
  const payment = (token: string) => call('PUT', `/${id}/payment`, token);
  assert.equal((await payment(user.token)).body.request.paymentStatus, 'Reported');
  await blocked('AwaitingPayment');
  assert.equal((await payment(c.token)).body.request.paymentStatus, 'Paid');
  assert.equal((await setLocked(admin, c.id)).body.user.isLocked, true);
  assert.equal((await setLocked(admin, c.id, false)).body.user.isLocked, false);
});

test('UC13: chỉ xét đơn của đúng công ty, cho mở khóa dù dữ liệu cũ còn đơn', async () => {
  const admin = makeUser('ADMIN').token;
  const { user, c, post } = await pendingQuote();
  const other = await pendingQuote();
  getDb().prepare('UPDATE users SET is_locked = 1 WHERE id = ?').run(c.id);
  assert.equal((await setLocked(admin, c.id, false)).body.user.isLocked, false);
  assert.equal((await post('cancel', { reason: 'Đã sửa xong' })).status, 200);
  const second = (await call('POST', '', user.token, body(c))).body.request;
  assert.equal((await setLocked(admin, c.id)).status, 409);
  assert.equal((await call('POST', `/${second.id}/reject`, c.token, { reason: 'Hết xe' })).status, 200);
  assert.equal((await setLocked(admin, c.id)).body.user.isLocked, true);
  assert.equal((await other.read()).status, 'Pending');
  assert.equal((await setLocked(admin, other.c.id)).status, 409);
});

test('UC13 × UC03: khóa trong lúc chờ ETA chặn tạo đơn, tạo trước chặn khóa', async (t) => {
  const admin = makeUser('ADMIN').token, user = makeUser('USER').token, c = makeCompany();
  const create = () => call('POST', '', user, body(c));
  const estimate = t.mock.method(getEtaEstimator(), 'estimate', async () => {
    assert.equal((await setLocked(admin, c.id)).body.user.isLocked, true);
    return { distanceKm: 1, etaMinutes: 10 };
  });
  const failed = await create();
  estimate.mock.restore();
  assert.equal(failed.status, 400);
  assert.equal(failed.body.error.details.field, 'serviceId');
  assert.equal(getDb().prepare('SELECT id FROM rescue_requests WHERE company_id = ?').get(c.companyId), undefined);
  assert.equal((await setLocked(admin, c.id, false)).status, 200);
  assert.equal((await create()).status, 201);
  assert.equal((await setLocked(admin, c.id)).status, 409);
});

test('UC13: mở khóa chỉ khôi phục ghép nối và tạo đơn với hồ sơ đã duyệt và gói đang bật', async () => {
  const admin = makeUser('ADMIN').token, user = makeUser('USER').token;
  const ready = makeCompany(), pending = makeCompany('Pending'), inactive = makeCompany();
  getDb().prepare('UPDATE rescue_services SET is_active = 0 WHERE id = ?').run(inactive.serviceId);
  for (const c of [ready, pending, inactive]) {
    const visible = async () => (await matches(user)).some((x: { serviceId: number }) => x.serviceId === c.serviceId);
    assert.equal((await setLocked(admin, c.id)).body.user.isLocked, true);
    assert.equal(await visible(), false);
    assert.equal((await call('POST', '', user, body(c))).status, 400);
    assert.equal((await setLocked(admin, c.id, false)).body.user.isLocked, false);
    assert.equal(await visible(), c === ready);
    assert.equal((await call('POST', '', user, body(c))).status, c === ready ? 201 : 400);
  }
});

test('UC09: bắt buộc duyệt đúng báo giá kể cả bằng giá gói, không tự nhận hoặc tự hết hạn', async () => {
  const { user, c, id, post, read, quote, approve } = await pendingQuote();
  assert.equal((await post('accept', { etaMinutes: 5 }, c.token)).status, 404);
  assert.equal((await approve()).status, 409);
  assert.equal((await post('decline-quote')).status, 409);
  for (const price of [-1, 1.5, null, '100', 2 ** 53]) {
    assert.equal((await post('quote', { price, etaMinutes: 15 }, c.token)).status, 400);
  }
  await quote();
  getDb().prepare("UPDATE rescue_requests SET quoted_at = '2020-01-01' WHERE id = ?").run(id);
  assert.equal((await post('quote', { price: 160000, etaMinutes: 20 }, c.token)).status, 409);
  assert.equal((await call('PATCH', `/${id}/eta`, c.token, { etaMinutes: 1 })).status, 409);
  assert.equal((await post('approve-quote', { price: 150000 }, c.token)).status, 403);
  assert.equal((await post('approve-quote', { price: 150000 }, makeUser('USER').token)).status, 404);
  assert.equal((await post('approve-quote', { price: 160000 })).status, 409);
  assert.equal((await post('reject', { reason: ' ' }, c.token)).status, 400);
  const waiting = await read();
  assert.deepEqual([waiting.status, waiting.quotedPrice, waiting.approvedBy], ['Pending', 150000, null]);
  assert.equal((await approve()).status, 200);
  assert.equal((await approve()).status, 409);
});

test('UC05/09: từ chối giá và rút có lý do làm hết hiệu lực báo giá', async () => {
  for (const withdraw of [false, true]) {
    const { c, post, read, quote, approve } = await pendingQuote();
    await quote();
    const result = withdraw ? await post('reject', { reason: 'Hết xe' }, c.token) : await post('decline-quote');
    assert.equal(result.status, 200);
    const r = await read();
    assert.deepEqual([r.status, r.rejectReason ?? r.cancelReason], withdraw ? ['Rejected', 'Hết xe'] : ['Cancelled', 'Không đồng ý giá']);
    assert.equal((await approve()).status, 409);
    assert.equal((await post('quote', { price: 1, etaMinutes: 1 }, c.token)).status, 409);
  }
});

test('UC09: duyệt và hủy/rút cạnh tranh chỉ một bên thắng', async () => {
  for (const withdraw of [true, false]) {
    const { c, post, read, quote, approve } = await pendingQuote();
    await quote();
    const stop = () => withdraw ? post('reject', { reason: 'Bận' }, c.token) : post('cancel', { reason: 'Đổi ý' });
    const results = await Promise.all(withdraw ? [approve(), stop()] : [stop(), approve()]);
    assert.deepEqual(results.map(x => x.status).sort(), [200, 409]);
    assert.deepEqual(await read(), results.find(x => x.status === 200)!.body.request);
  }
});

test('UC15: công ty xác nhận trước hoặc đồng thời, đúng quyền, hoàn tất một lần dù gửi lặp', async () => {
  for (const concurrent of [false, true]) {
    const { c, id, user, complete, read } = await pendingQuote();
    await complete();
    const pay = (token: string) => call('PUT', `/${id}/payment`, token);
    assert.equal((await pay(makeCompany().token)).status, 404);
    assert.equal((await pay(makeUser('USER').token)).status, 404);
    assert.equal((await pay(makeUser('ADMIN').token)).status, 403);
    if (concurrent) {
      const results = await Promise.all([pay(user.token), pay(c.token), pay(user.token), pay(c.token)]);
      assert.ok(results.every(r => r.status === 200));
    } else assert.equal((await pay(c.token)).body.request.paymentStatus, 'Paid');
    const paid = await read();
    assert.deepEqual([paid.status, paid.paymentStatus, paid.reviewed], ['Completed', 'Paid', false]);
    assert.ok(paid.completedAt);
    for (const token of [user.token, c.token]) assert.deepEqual((await pay(token)).body.request, paid);
  }
});

test('Chặn UC15 khi chưa xử lý xong, kể cả khi đã duyệt giá', async () => {
  const { id, user, c, post, quote, approve, read } = await pendingQuote();
  await quote();
  await approve();
  for (const status of ['Accepted', 'InProgress']) {
    if (status === 'InProgress') await post('start', {}, c.token);
    for (const token of [user.token, c.token]) assert.equal((await call('PUT', `/${id}/payment`, token)).status, 409);
    const r = await read();
    assert.deepEqual([r.status, r.paymentStatus, r.quotedPrice], [status, null, 150000]);
  }
});

test('UC15: khách báo trả vẫn chờ, không đổi ETA, hủy hoặc hoàn tất lại, bỏ API phản hồi cũ', async () => {
  const { id, user, c, post, complete, read } = await pendingQuote();
  await complete();
  const pay = (token: string) => call('PUT', `/${id}/payment`, token);
  const reported = (await pay(user.token)).body.request;
  assert.deepEqual([reported.status, reported.paymentStatus, reported.completedAt], ['AwaitingPayment', 'Reported', null]);
  assert.deepEqual((await pay(user.token)).body.request, reported);
  assert.equal((await call('PUT', `/${id}/service-received`, user.token)).status, 404);
  assert.equal((await call('PATCH', `/${id}/eta`, c.token, { etaMinutes: 10 })).status, 409);
  assert.equal((await post('cancel', { reason: 'Đã xong' })).status, 409);
  assert.equal((await post('complete', {}, c.token)).status, 409);
  assert.equal((await call('PUT', `/${id}/payment`, user.token, { paymentStatus: 'Paid' })).status, 400);
  assert.deepEqual(await read(), reported);
  const paid = (await pay(c.token)).body.request;
  assert.equal(paid.revision, reported.revision + 1);
  assert.deepEqual([paid.status, paid.paymentStatus, paid.quotedPrice], ['Completed', 'Paid', reported.quotedPrice]);
  assert.ok(paid.completedAt);
});
