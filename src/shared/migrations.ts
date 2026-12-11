import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const defaultDirectory = fileURLToPath(new URL('../../db/migrations/', import.meta.url));

function readMigrations(directory: string) {
  const files = readdirSync(directory).filter(name => /\.sql$/i.test(name));
  if (!files.length) throw new Error('Không tìm thấy migration SQLite trong ' + directory);
  const migrations = files.map(name => {
    const match = /^V([1-9]\d*)__[a-zA-Z0-9_]+\.sql$/.exec(name);
    if (!match) throw new Error('Tên migration không hợp lệ: ' + name);
    const sql = readFileSync(join(directory, name), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    // Kiểm tra cả lệnh sau dấu ; trên cùng dòng. Bỏ qua chuỗi và chú thích SQL.
    const statements = sql.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|--[^\n]*|\/\*[\s\S]*?\*\//g, ' ');
    if (!statements.trim() || /(?:^|;)\s*(BEGIN|COMMIT|ROLLBACK|END|SAVEPOINT|RELEASE)\b/i.test(statements)) {
      throw new Error('Migration rỗng hoặc tự điều khiển giao dịch: ' + name);
    }
    return { version: Number(match[1]), name, sql, checksum: createHash('sha256').update(sql).digest('hex') };
  }).sort((a, b) => a.version - b.version);
  migrations.forEach(({ version, name }, i) => {
    if (version !== i + 1) throw new Error(`Thiếu hoặc trùng phiên bản migration tại ${name}, cần V${i + 1}.`);
  });
  return migrations;
}

// Đối chiếu cả CHECK và chỉ mục. Không coi hai bảng có cùng danh sách cột là cùng phiên bản.
export function schemaDefinition(db: DatabaseSync) {
  return db.prepare(`SELECT sql FROM sqlite_schema WHERE sql IS NOT NULL
    AND name NOT GLOB 'sqlite_*' AND name <> 'schema_migrations' ORDER BY type, name`).all()
    .map(row => String(row.sql).replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').trim()).join('\n');
}

// Chấp nhận schema V1 đã khởi tạo trước khi có lịch sử. Không đoán phiên bản của CSDL khác.
function checkInitialSchema(db: DatabaseSync, initialSql: string) {
  const current = schemaDefinition(db);
  if (!current) return;
  const reference = new DatabaseSync(':memory:');
  try {
    reference.exec(initialSql);
    if (current !== schemaDefinition(reference)) {
      throw new Error('SQLite chưa có lịch sử và khác cấu trúc V1. Kiểm tra DB_PATH. Không tự chuyển dữ liệu trước V1.');
    }
  } finally {
    reference.close();
  }
}

/** Một giao dịch cho cả cấu trúc, chuyển dữ liệu và lịch sử. Chạy trước khi API nhận yêu cầu. */
export function migrate(db: DatabaseSync, directory = defaultDirectory) {
  const migrations = readMigrations(directory);
  // SQLite chỉ cho đổi foreign_keys ngoài giao dịch. Bảng cha có thể được dựng lại bởi migration.
  db.exec('PRAGMA foreign_keys = OFF');
  try {
    db.exec('BEGIN IMMEDIATE');
    db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY, name TEXT NOT NULL, checksum TEXT NOT NULL,
      installed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )`);
    const history = db.prepare('SELECT version, name, checksum FROM schema_migrations ORDER BY version').all();
    if (!history.length) checkInitialSchema(db, migrations[0].sql);
    history.forEach((row, i) => {
      const m = migrations[i];
      if (!m || m.version !== row.version || m.name !== row.name || m.checksum !== row.checksum) {
        throw new Error(`Lịch sử migration không khớp ${row.name}. Khôi phục tệp gốc và tạo phiên bản mới.`);
      }
    });
    const record = db.prepare('INSERT INTO schema_migrations (version, name, checksum) VALUES (?, ?, ?)');
    for (const m of migrations.slice(history.length)) {
      try {
        db.exec(m.sql);
        const violation = db.prepare('PRAGMA foreign_key_check').get();
        if (violation) throw new Error(`Vi phạm khóa ngoại ở bảng ${violation.table}, dòng ${violation.rowid}`);
        record.run(m.version, m.name, m.checksum);
      } catch (e) {
        throw new Error(`Lỗi migration ${m.name}: ${(e as Error).message}`, { cause: e });
      }
    }
    db.exec('COMMIT');
  } catch (e) {
    if (db.isTransaction) db.exec('ROLLBACK');
    throw e;
  } finally {
    db.exec('PRAGMA foreign_keys = ON');
  }
}
