import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

const schema = readFileSync(new URL('../../docs/contracts/schema.sql', import.meta.url), 'utf8');

/** Mở CSDL SQLite và áp schema (idempotent). Dùng ':memory:' cho test. */
export function openDb(path: string): DatabaseSync {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(schema);
  // CREATE TABLE IF NOT EXISTS không thêm cột mới vào CSDL tạo trước Tuần 4.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('users') WHERE name = 'is_locked'").get()) {
    db.exec('ALTER TABLE users ADD COLUMN is_locked INTEGER NOT NULL DEFAULT 0 CHECK (is_locked IN (0, 1))');
  }
  return db;
}

/** Chạy `fn` trong một transaction: lỗi → ROLLBACK rồi ném lại. */
export function transaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

let instance: DatabaseSync | undefined;

/** CSDL dùng chung cho toàn bộ server. Các module gọi getDb() thay vì tự mở kết nối. */
export function getDb(): DatabaseSync {
  return (instance ??= openDb(process.env.DB_PATH ?? 'data/app.db'));
}
