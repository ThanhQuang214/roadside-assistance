import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareRoute, splitRoute } from './tracking-route.ts';

test('Xe đi theo quãng đường tích lũy qua khúc rẽ và không bỏ qua hai ghim lệch đường', () => {
  const from = { lat: 0, lng: 0 }, to = { lat: 3, lng: 1 };
  const turn = { lat: 0, lng: 1 };
  const route = prepareRoute(from, to, [{ lat: 0, lng: 0.1 }, turn, turn, { lat: 2.9, lng: 1 }]);
  assert.equal(route.points.length, 5);
  const half = splitRoute(route, 0.5);
  assert.equal(half.lng, 1);
  assert.ok(Math.abs(half.lat - 1) < 1e-8);
  assert.deepEqual(half.traveled.at(-1), half.remaining[0]);
  assert.deepEqual(half.traveled.at(-2), turn);
  assert.deepEqual(splitRoute(route, 0).remaining[0], from);
  assert.deepEqual(splitRoute(route, 1).traveled.at(-1), to);
});

test('Không có tuyến dùng đường thẳng, trạm trùng sự cố vẫn có vị trí hợp lệ', () => {
  const from = { lat: 20, lng: 104 }, to = { lat: 22, lng: 106 };
  const half = splitRoute(prepareRoute(from, to, null), 0.5);
  assert.deepEqual(half.traveled, [from, { lat: 21, lng: 105 }]);
  const same = splitRoute(prepareRoute(from, from, null), 0.5);
  assert.equal(same.lat, from.lat);
  assert.equal(same.lng, from.lng);
});
