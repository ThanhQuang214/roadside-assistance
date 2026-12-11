// UC10 Thẩm định đơn vị cứu hộ, UC11 Kiểm duyệt đánh giá, UC12 Thống kê vận hành, quản lý tài khoản (khóa/mở) – api-contract.md §3.6. Mount tại '/api/admin'.
import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { getDb, transaction } from '../shared/db.ts';
import { HttpError } from '../shared/http.ts';
import { RESCUE_STATUSES, type RescueStatus } from '../shared/state/rescue-request-state.ts';
import { requireRole } from '../auth/auth-middleware.ts';
import { ACTIVE_STATUSES } from '../rescue-request/rescue-validation.ts';
import { REVIEW_SELECT, findReview, refreshCompanyRating, toReview } from '../feedback-chat/review.api.ts';
import { COMPANY_SELECT, findCompanyById } from './company-store.ts';

export const adminRouter = Router();
adminRouter.use(...requireRole('ADMIN'));

const APPROVAL_STATUSES = ['Pending', 'Approved', 'Rejected'];

// UC10 bước 2 + 2a: danh sách, lọc theo trạng thái, tìm theo tên / số giấy phép / mã hồ sơ.
adminRouter.get('/companies', (req, res) => {
  const { approvalStatus, q } = req.query;
  const where: string[] = [];
  const params: string[] = [];
  if (approvalStatus) {
    if (typeof approvalStatus !== 'string' || !APPROVAL_STATUSES.includes(approvalStatus)) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Trạng thái lọc không hợp lệ.', { field: 'approvalStatus' });
    }
    where.push('approval_status = ?');
    params.push(approvalStatus);
  }
  if (typeof q === 'string' && q.trim()) {
    where.push('(name LIKE ? OR license_number LIKE ? OR CAST(id AS TEXT) = ?)');
    params.push(`%${q.trim()}%`, `%${q.trim()}%`, q.trim());
  }
  const sql = `${COMPANY_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC, id DESC`;
  res.json({ items: getDb().prepare(sql).all(...params) });
});

adminRouter.get('/companies/:id', (req, res) => {
  const company = findCompanyById(getDb(), Number(req.params.id));
  if (!company) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ công ty');
  res.json({ company });
});

/** Chỉ đổi khi hồ sơ còn Pending (WHERE … = 'Pending') → hai Admin bấm cùng lúc thì người sau nhận 409 (UC10-6.1). */
function decide(id: number, setSql: string, params: (string | null)[]) {
  const db = getDb();
  const { changes } = db.prepare(`UPDATE rescue_companies SET ${setSql} WHERE id = ? AND approval_status = 'Pending'`).run(...params, id);
  if (changes === 0) {
    if (!findCompanyById(db, id)) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ công ty');
    throw new HttpError(409, 'CONFLICT', 'Hồ sơ đã được xử lý trước đó. Vui lòng tải lại.');
  }
  return findCompanyById(db, id);
}

adminRouter.post('/companies/:id/approve', (req, res) => {
  const company = decide(Number(req.params.id),
    `approval_status = 'Approved', approved_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), reject_reason = NULL`, []);
  res.json({ company });
});

adminRouter.post('/companies/:id/reject', (req, res) => {
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
  if (reason.length < 1 || reason.length > 255) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Vui lòng nhập lý do từ chối (tối đa 255 ký tự).', { field: 'reason' });
  }
  res.json({ company: decide(Number(req.params.id), `approval_status = 'Rejected', reject_reason = ?`, [reason]) });
});

// ---------- Quản lý tài khoản người dùng: khóa / mở khóa (AdminUserController, Tuần 4) ----------

const USER_SELECT = `SELECT u.id, u.email, u.phone, u.full_name AS fullName, u.role, u.is_locked AS isLocked,
  u.created_at AS createdAt, c.name AS companyName FROM users u LEFT JOIN rescue_companies c ON c.user_id = u.id`;
const toUser = ({ isLocked, ...u }: any) => ({ ...u, isLocked: isLocked === 1 });

adminRouter.get('/users', (req, res) => {
  const { role, q } = req.query;
  const where: string[] = [];
  const params: string[] = [];
  if (role) {
    if (role !== 'USER' && role !== 'COMPANY' && role !== 'ADMIN') {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Vai trò lọc không hợp lệ.', { field: 'role' });
    }
    where.push('u.role = ?');
    params.push(role);
  }
  if (typeof q === 'string' && q.trim()) {
    where.push('(u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)');
    params.push(...Array(3).fill(`%${q.trim()}%`));
  }
  const sql = `${USER_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY u.id DESC`;
  res.json({ items: getDb().prepare(sql).all(...params).map(toUser) });
});

/** Khóa có hiệu lực ngay: requireAuth chặn cả token đã cấp. Không khóa tài khoản ADMIN để tránh mất quyền quản trị. */
adminRouter.patch('/users/:id', (req, res) => {
  const { isLocked } = req.body ?? {};
  if (typeof isLocked !== 'boolean') throw new HttpError(400, 'VALIDATION_ERROR', 'isLocked phải là true hoặc false.', { field: 'isLocked' });
  const db = getDb();
  const id = Number(req.params.id);
  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(id) as { role: string } | undefined;
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy tài khoản');
  if (user.role === 'ADMIN') throw new HttpError(403, 'FORBIDDEN', 'Không thể khóa tài khoản quản trị viên.');
  if (user.role === 'COMPANY' && isLocked) {
    // UC13: kiểm tra ngay trong lệnh ghi để không bỏ sót đơn vừa tạo ở UC03.
    const { changes } = db.prepare(`UPDATE users SET is_locked = 1
      WHERE id = ? AND NOT EXISTS (
        SELECT 1 FROM rescue_companies c JOIN rescue_requests r ON r.company_id = c.id
        WHERE c.user_id = users.id AND r.status IN (${ACTIVE_STATUSES.map(() => '?').join(', ')})
      )`).run(id, ...ACTIVE_STATUSES);
    if (!changes) {
      throw new HttpError(409, 'CONFLICT', 'Không thể khóa công ty vì còn đơn đang chờ, đã tiếp nhận, đang cứu hộ hoặc chờ thanh toán. Hãy xử lý xong các đơn này trước khi khóa.');
    }
  } else {
    db.prepare('UPDATE users SET is_locked = ? WHERE id = ?').run(isLocked ? 1 : 0, id);
  }
  res.json({ user: toUser(db.prepare(`${USER_SELECT} WHERE u.id = ?`).get(id)) });
});

// ---------- UC12 Thống kê vận hành (AdminStatsController) ----------

/** completionRate = Completed / số đơn đã kết thúc (Completed + Cancelled + Rejected); null khi chưa có đơn kết thúc. */
adminRouter.get('/stats', (_req, res) => {
  const db = getDb();
  const byStatus = Object.fromEntries(RESCUE_STATUSES.map((s) => [s, 0])) as Record<RescueStatus, number>;
  for (const r of db.prepare('SELECT status, COUNT(*) AS n FROM rescue_requests GROUP BY status').all() as { status: RescueStatus; n: number }[]) {
    byStatus[r.status] = r.n;
  }
  const finished = byStatus.Completed + byStatus.Cancelled + byStatus.Rejected;
  const companies = { Pending: 0, Approved: 0, Rejected: 0 } as Record<string, number>;
  for (const r of db.prepare('SELECT approval_status AS s, COUNT(*) AS n FROM rescue_companies GROUP BY approval_status').all() as { s: string; n: number }[]) {
    companies[r.s] = r.n;
  }
  res.json({
    requests: {
      total: Object.values(byStatus).reduce((a, b) => a + b, 0),
      byStatus,
      completionRate: finished ? byStatus.Completed / finished : null,
    },
    serviceTypes: db.prepare(`SELECT t.code, t.name, COUNT(r.id) AS count FROM service_types t
      LEFT JOIN rescue_services s ON s.service_type_id = t.id LEFT JOIN rescue_requests r ON r.service_id = s.id
      GROUP BY t.id ORDER BY count DESC, t.id`).all(),
    incidentTypes: db.prepare(`SELECT incident_type AS incidentType, COUNT(*) AS count FROM incident_classifications
      GROUP BY incident_type ORDER BY count DESC, incident_type`).all(),
    companies,
    reviews: db.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(is_hidden), 0) AS hidden,
      AVG(CASE WHEN is_hidden = 0 THEN stars END) AS averageStars FROM reviews`).get(),
  });
});

// ---------- UC11 Kiểm duyệt nội dung đánh giá (AdminReviewController) ----------

adminRouter.get('/reviews', (req, res) => {
  const { isHidden } = req.query;
  if (isHidden !== undefined && isHidden !== 'true' && isHidden !== 'false') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Bộ lọc trạng thái hiển thị không hợp lệ.', { field: 'isHidden' });
  }
  const where = isHidden === undefined ? '' : `WHERE rv.is_hidden = ${isHidden === 'true' ? 1 : 0}`;
  res.json({ items: getDb().prepare(`${REVIEW_SELECT} ${where} ORDER BY rv.created_at DESC, rv.id DESC`).all().map(toReview) });
});

/** Ẩn / hiện lại hoặc xóa đánh giá vi phạm, rồi tính lại điểm trung bình của công ty trong cùng transaction. */
function moderate(id: number, apply: (db: DatabaseSync) => void) {
  const db = getDb();
  const review = findReview(db, id);
  if (!review) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy đánh giá');
  transaction(db, () => {
    apply(db);
    refreshCompanyRating(db, review.company.id);
  });
}

adminRouter.patch('/reviews/:id', (req, res) => {
  const { isHidden } = req.body ?? {};
  if (typeof isHidden !== 'boolean') throw new HttpError(400, 'VALIDATION_ERROR', 'isHidden phải là true hoặc false.', { field: 'isHidden' });
  const id = Number(req.params.id);
  moderate(id, (db) => db.prepare('UPDATE reviews SET is_hidden = ? WHERE id = ?').run(isHidden ? 1 : 0, id));
  res.json({ review: findReview(getDb(), id) });
});

adminRouter.delete('/reviews/:id', (req, res) => {
  const id = Number(req.params.id);
  moderate(id, (db) => {
    db.prepare('INSERT OR IGNORE INTO deleted_review_requests (request_id) SELECT request_id FROM reviews WHERE id = ?').run(id);
    db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  });
  res.status(204).end();
});
