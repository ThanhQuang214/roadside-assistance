import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { migrate } from './migrations.ts';

/** Mở SQLite và áp dụng các migration còn thiếu. Dùng ':memory:' cho test. */
export function openDb(path: string): DatabaseSync {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  try {
    db.exec('PRAGMA busy_timeout = 5000');
    migrate(db);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

/** Chạy `fn` trong một transaction: lỗi → ROLLBACK rồi ném lại. */
export function transaction<T>(db: DatabaseSync, fn: () => T): T {
  // Các giao dịch nghiệp vụ đều ghi. Lấy quyền ghi trước khi đọc trạng thái đơn.
  db.exec('BEGIN IMMEDIATE');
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
