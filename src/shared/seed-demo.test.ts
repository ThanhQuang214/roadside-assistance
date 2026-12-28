import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import bcrypt from 'bcryptjs';
import { seed } from '../../scripts/seed-demo.ts';
import { findCandidates } from '../matching-ai/matching.api.ts';
import { openDb } from './db.ts';
import { RESCUE_STATUSES } from './state/rescue-request-state.ts';
import { AverageSpeedEtaEstimator } from './strategy/eta-estimator.ts';
import { MATCHING_STRATEGIES } from './strategy/matching-strategy.ts';

function fixture(t: TestContext) {
  const db = openDb(':memory:');
  t.after(() => db.close());
  return db;
}

test('Seed demo đủ các bước điều phối, giá và lịch sử khớp đúng khách, gói và công ty', t => {
  const db = fixture(t);
  seed(db);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
  const orders = db.prepare(`SELECT r.*, s.company_id AS provider, s.base_price, s.service_type_id,
    ic.suggested_service_type_id, u.phone, rv.request_id AS reviewed, rv.created_at AS review_time
    FROM rescue_requests r JOIN rescue_services s ON r.service_id = s.id JOIN users u ON u.id = r.user_id
    LEFT JOIN incident_classifications ic ON ic.request_id = r.id LEFT JOIN reviews rv ON rv.request_id = r.id`).all();
  assert.deepEqual(new Set(orders.map(r => r.status)), new Set(RESCUE_STATUSES));
  assert.equal(new Set(orders.map(r => r.service_type_id)).size, 6);
  assert.equal(new Set(orders.map(r => r.vehicle_type_id)).size, 3);
  for (const r of orders) {
    assert.equal(r.company_id, r.provider);
    assert.equal(r.service_type_id, r.suggested_service_type_id);
    assert.equal(r.estimated_price, r.base_price);
    assert.equal(r.contact_phone, r.phone);
    assert.ok(String(r.created_at) <= String(r.updated_at) && String(r.updated_at) <= new Date().toISOString());
    if (r.reviewed) {
      assert.equal(r.status, 'Completed');
      assert.ok(String(r.completed_at) <= String(r.review_time));
    }
  }
  assert.ok(orders.some(r => r.status === 'Completed' && !r.reviewed));
  assert.ok(orders.some(r => r.status === 'Pending' && r.quoted_at === null));
  assert.ok(orders.some(r => r.status === 'Pending' && r.quoted_at && r.quoted_price !== r.estimated_price));
  assert.ok(orders.some(r => r.payment_status === 'Unconfirmed' && r.quoted_price !== r.estimated_price));
  assert.ok(orders.some(r => r.payment_status === 'Reported'));
  assert.throws(() => seed(db), /đã tồn tại/);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM rescue_requests').get()!.n, orders.length);
});

test('Seed demo ở Hồ Hoàn Kiếm có ba lựa chọn đứng đầu khác nhau và lọc đúng gói, tài khoản', async t => {
  const db = fixture(t);
  seed(db);
  const candidates = (code: string) => findCandidates(db, { lat: 21.0285, lng: 105.8542 }, code, 20, new AverageSpeedEtaEstimator());
  const tires = await candidates('TIRE');
  assert.equal(tires.length, 3);
  assert.equal(MATCHING_STRATEGIES.nearest.rank(tires)[0].companyName, 'Cứu hộ Tràng Tiền');
  assert.equal(MATCHING_STRATEGIES.rating.rank(tires)[0].companyName, 'Cứu hộ Tây Hà');
  assert.equal(MATCHING_STRATEGIES.weighted.rank(tires)[0].companyName, 'Trạm Bách Khoa');
  assert.equal(tires.find(c => c.companyName === 'Cứu hộ Tràng Tiền')!.rating, 4); // Không tính đánh giá ẩn.
  for (const { code } of db.prepare('SELECT code FROM service_types').all()) {
    const items = await candidates(String(code));
    assert.ok(new Set(items.map(i => i.companyId)).size >= 2);
    assert.equal(items.length, new Set(items.map(i => i.companyId)).size);
  }
});

test('Seed một lần có đúng một Admin dùng chung mật khẩu demo', t => {
  const db = fixture(t);
  seed(db);
  const admins = db.prepare("SELECT email, password_hash FROM users WHERE role = 'ADMIN'").all();
  assert.equal(admins.length, 1);
  assert.equal(admins[0].email, 'admin@roadside.test');
  assert.ok(bcrypt.compareSync('123123123', String(admins[0].password_hash)));
});

test('Trùng email giữa chừng hoàn tác toàn bộ seed và giữ nguyên tài khoản cũ', t => {
  const db = fixture(t);
  db.exec(`INSERT INTO users (email, phone, password_hash, full_name, role)
    VALUES ('pending@roadside.test', '0900000123', 'old', 'Khách đã có', 'USER')`);
  assert.throws(() => seed(db), /pending@roadside\.test/);
  const users = db.prepare('SELECT * FROM users').all();
  assert.equal(users.length, 1);
  assert.equal(users[0].role, 'USER');
  assert.equal(users[0].password_hash, 'old');
  assert.equal(db.prepare('SELECT COUNT(*) n FROM rescue_companies').get()!.n, 0);
});
