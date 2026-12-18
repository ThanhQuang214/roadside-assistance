import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { errorHandler } from '../shared/http.ts';
import { signToken } from '../auth/auth-middleware.ts';
import { getDb } from '../shared/db.ts';
import { matchingAiRouter } from './matching.api.ts';

test('Tra cứu địa chỉ kiểm tra quyền, tọa độ và cache kết quả', async () => {
  process.env.DB_PATH = ':memory:';
  getDb().exec(`INSERT INTO users (id, email, phone, password_hash, full_name, role) VALUES
    (1, 'user@test.vn', '0900000001', 'x', 'Khách', 'USER'),
    (2, 'company@test.vn', '0900000002', 'x', 'Công ty', 'COMPANY')`);
  let requests = 0;
  const provider = createServer((req, res) => {
    requests++;
    assert.match(req.url!, /lat=21.0285/);
    assert.match(req.headers['user-agent']!, /RoadsideAssistance/);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ display_name: 'Hồ Hoàn Kiếm, Hà Nội, Việt Nam' }));
  }).listen(0);
  await new Promise<void>((resolve) => provider.once('listening', resolve));
  process.env.GEOCODING_URL = `http://localhost:${(provider.address() as AddressInfo).port}`;
  const app = express();
  app.use('/api', matchingAiRouter);
  app.use(errorHandler);
  const server = app.listen(0);
  after(() => { server.close(); provider.close(); delete process.env.GEOCODING_URL; });
  const base = `http://localhost:${(server.address() as AddressInfo).port}/api/location/address`;
  const get = (query: string, role: 'USER' | 'COMPANY' = 'USER') => fetch(`${base}?${query}`, {
    headers: { Authorization: `Bearer ${signToken(role === 'USER' ? 1 : 2, role)}` },
  });
  assert.equal((await get('lat=50&lng=105')).status, 400);
  assert.equal((await get('lat=21.0285&lng=105.8542', 'COMPANY')).status, 403);
  const first = await get('lat=21.0285&lng=105.8542');
  assert.equal(first.status, 200);
  assert.deepEqual(await first.json(), { address: 'Hồ Hoàn Kiếm, Hà Nội, Việt Nam' });
  assert.equal((await get('lat=21.0285&lng=105.8542')).status, 200);
  assert.equal(requests, 1);
  assert.equal((await get('lat=21.03&lng=105.85')).status, 503);
});
