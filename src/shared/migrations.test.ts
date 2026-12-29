import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { openDb } from './db.ts';
import { migrate, schemaDefinition } from './migrations.ts';
import { seed } from '../../scripts/seed-demo.ts';

const sql = (file: string) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
const history = (db: DatabaseSync) => db.prepare('SELECT * FROM schema_migrations ORDER BY version').all();

function fixture(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'roadside-migrations-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'app.db');
  const write = (name: string, text: string) => writeFileSync(join(dir, name), text);
  write('V1__initial_schema.sql', sql('db/migrations/V1__initial_schema.sql'));
  return { file, dir, write };
}

test('Khởi tạo SQLite mới đúng hợp đồng và danh mục, mở lại không chạy lại SQL', t => {
  const { file } = fixture(t);
  const reference = new DatabaseSync(':memory:');
  const db = openDb(file);
  let initial;
  try {
    reference.exec(sql('docs/contracts/schema.sql'));
    assert.equal(schemaDefinition(db), schemaDefinition(reference));
    for (const table of ['service_types', 'vehicle_types']) {
      const query = `SELECT * FROM ${table} ORDER BY id`;
      assert.deepEqual(db.prepare(query).all(), reference.prepare(query).all());
    }
    assert.equal(db.prepare('SELECT COUNT(*) n FROM users').get()!.n, 0);
    initial = history(db);
    assert.equal(initial[0].version, 1);
    db.exec("UPDATE service_types SET name = 'Đã chỉnh sửa' WHERE id = 1");
  } finally {
    db.close();
    reference.close();
  }
  const reopened = openDb(file);
  try {
    assert.deepEqual(history(reopened), initial);
    assert.equal(reopened.prepare('SELECT name FROM service_types WHERE id = 1').get()!.name, 'Đã chỉnh sửa');
    assert.equal(reopened.prepare('PRAGMA foreign_keys').get()!.foreign_keys, 1);
  } finally {
    reopened.close();
  }
});

test('V1 có dữ liệu lên V2 giữ nguyên đơn, dùng mốc xuất phát cho hành trình cũ', t => {
  const { file, dir } = fixture(t);
  const v1 = new DatabaseSync(file);
  let old;
  try {
    migrate(v1, dir);
    seed(v1);
    old = v1.prepare('SELECT * FROM rescue_requests ORDER BY id').all();
  } finally {
    v1.close();
  }
  const db = openDb(file);
  try {
    assert.deepEqual(history(db).map(row => row.version), [1, 2]);
    const rows = db.prepare('SELECT * FROM rescue_requests ORDER BY id').all();
    assert.ok(rows.some(r => r.status === 'InProgress' && r.started_at));
    assert.deepEqual(rows.map(r => ({ ...r })), old.map(r => ({ ...r, eta_updated_at: null, eta_progress: 0 })));
    assert.throws(() => db.exec('UPDATE rescue_requests SET eta_progress = 1.1'), /CHECK/);
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
  } finally {
    db.close();
  }
});

test('Các phiên bản giả lập V1 → V10 chạy theo thứ tự số và giữ dữ liệu khi khởi động lại', t => {
  const { file, dir, write } = fixture(t);
  const first = new DatabaseSync(file);
  try {
    migrate(first, dir);
    first.exec("INSERT INTO users (email,phone,password_hash,full_name,role) VALUES ('a@test.vn','0900000000','x','An','USER')");
  } finally {
    first.close();
  }
  write('V2__add_counter.sql', 'ALTER TABLE users ADD COLUMN counter INTEGER NOT NULL DEFAULT 0; UPDATE users SET counter = 1;');
  for (let i = 3; i <= 10; i++) write(`V${i}__update.sql`, 'UPDATE users SET counter = counter + 1;');
  const db = new DatabaseSync(file);
  try {
    migrate(db, dir);
    migrate(db, dir);
    assert.deepEqual(history(db).map(row => row.version), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.deepEqual({ ...db.prepare('SELECT id, full_name, counter FROM users').get() }, { id: 1, full_name: 'An', counter: 9 });
  } finally {
    db.close();
  }
});

test('Lỗi SQL hoặc khóa ngoại hoàn tác cả cấu trúc, dữ liệu và lịch sử. Sửa xong chạy lại được', t => {
  const { dir, write } = fixture(t);
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  migrate(db, dir);
  const initial = history(db);
  write('V2__parent.sql', "CREATE TABLE parent (id INTEGER PRIMARY KEY); INSERT INTO parent VALUES (1); DELETE FROM vehicle_types;");
  for (const invalid of ['INSERT INTO missing VALUES (1);', 'CREATE TABLE child (ref REFERENCES parent(id)); INSERT INTO child VALUES (2);']) {
    write('V3__child.sql', invalid);
    assert.throws(() => migrate(db, dir), /V3__child/);
    assert.deepEqual(history(db), initial);
    assert.equal(db.prepare("SELECT name FROM sqlite_schema WHERE name = 'parent'").get(), undefined);
    assert.equal(db.prepare('SELECT COUNT(*) n FROM vehicle_types').get()!.n, 3);
    assert.equal(db.prepare('PRAGMA foreign_keys').get()!.foreign_keys, 1);
  }
  write('V3__child.sql', 'CREATE TABLE child (ref REFERENCES parent(id)); INSERT INTO child VALUES (1);');
  migrate(db, dir);
  assert.equal(history(db).length, 3);
  assert.throws(() => db.exec('INSERT INTO child VALUES (2)'), /FOREIGN KEY/);
});

test('Từ chối tên sai, trùng hoặc thiếu phiên bản và lịch sử bị sửa, bỏ qua khác biệt CRLF', t => {
  const { dir, write } = fixture(t);
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const v1 = 'V1__initial_schema.sql';
  migrate(db, dir);
  const initial = history(db);
  const original = sql('db/migrations/' + v1);
  write(v1, original.replace(/\r?\n/g, '\r\n'));
  migrate(db, dir);
  write(v1, original + '\n-- edited');
  assert.throws(() => migrate(db, dir), /Lịch sử/);
  write(v1, original);
  for (const name of ['V2_bad.sql', 'V1__duplicate.sql', 'V3__gap.sql']) {
    write(name, 'SELECT 1;');
    assert.throws(() => migrate(db, dir), /migration/);
    rmSync(join(dir, name));
  }
  assert.deepEqual(history(db), initial);
  write('V2__valid.sql', "SELECT 'Ghi chú ; COMMIT';");
  migrate(db, dir);
  rmSync(join(dir, 'V2__valid.sql'));
  assert.throws(() => migrate(db, dir), /Lịch sử/);
  assert.equal(history(db).length, 2);
});

test('Từ chối tệp tự commit trước khi có thể ghi dở dang', t => {
  const { dir, write } = fixture(t);
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  migrate(db, dir);
  write('V2__commit.sql', 'DELETE FROM users; /* nhầm */ COMMIT; SELECT * FROM missing;');
  assert.throws(() => migrate(db, dir), /điều khiển giao dịch/);
  assert.equal(history(db).length, 1);
});

test('CSDL đã khởi tạo đúng V1 được nhận diện, cấu trúc lạ không bị sửa', t => {
  const { dir } = fixture(t);
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec('CREATE TABLE other (id INTEGER PRIMARY KEY); INSERT INTO other VALUES (9)');
  assert.throws(() => migrate(db, dir), /khác cấu trúc V1/);
  assert.equal(db.prepare('SELECT id FROM other').get()!.id, 9);
  assert.equal(db.prepare("SELECT name FROM sqlite_schema WHERE name = 'schema_migrations'").get(), undefined);
  db.exec('DROP TABLE other');
  db.exec(sql('db/migrations/V1__initial_schema.sql'));
  migrate(db, dir);
  assert.equal(history(db).length, 1);
});
