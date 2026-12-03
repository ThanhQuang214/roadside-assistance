// UC06 Đánh giá chất lượng dịch vụ (ReviewController – M2) – api-contract.md §3.7. Mount tại '/api'.
// Kiểm duyệt (ẩn/xóa – UC11) ở company-management/admin.api.ts, dùng chung REVIEW_SELECT và refreshCompanyRating().
import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { getDb, transaction } from '../shared/db.ts';
import { HttpError } from '../shared/http.ts';
import { InvalidTransitionError } from '../shared/state/rescue-request-state.ts';
import { loadRescueRequest } from '../shared/state/rescue-request-store.ts';
import { getAuth, requireAuth, requireRole } from '../auth/auth-middleware.ts';
import { check, findRequest } from '../rescue-request/rescue-store.ts';
import { validateReview } from './feedback-validation.ts';

export const reviewRouter = Router();

export type Review = {
  id: number; requestId: number; stars: number; comment: string | null; isHidden: boolean; createdAt: string;
  user: { id: number; fullName: string }; company: { id: number; name: string };
};

export const REVIEW_SELECT = `
  SELECT rv.id, rv.request_id AS requestId, rv.stars, rv.comment, rv.is_hidden AS isHidden, rv.created_at AS createdAt,
         u.id AS uId, u.full_name AS uName, c.id AS cId, c.name AS cName
  FROM reviews rv JOIN users u ON u.id = rv.user_id JOIN rescue_companies c ON c.id = rv.company_id`;

export const toReview = ({ uId, uName, cId, cName, isHidden, ...r }: any): Review =>
  ({ ...r, isHidden: isHidden === 1, user: { id: uId, fullName: uName }, company: { id: cId, name: cName } });

export const findReview = (db: DatabaseSync, id: number): Review | null => {
  const row = db.prepare(`${REVIEW_SELECT} WHERE rv.id = ?`).get(id);
  return row ? toReview(row) : null;
};

/** ratingAvg / ratingCount tính lại từ các đánh giá không bị ẩn. Gọi trong cùng transaction với thao tác ghi đánh giá. */
export function refreshCompanyRating(db: DatabaseSync, companyId: number) {
  db.prepare(`UPDATE rescue_companies SET
      rating_avg = (SELECT AVG(stars) FROM reviews WHERE company_id = ?1 AND is_hidden = 0),
      rating_count = (SELECT COUNT(*) FROM reviews WHERE company_id = ?1 AND is_hidden = 0)
    WHERE id = ?1`).run(companyId);
}

// Bước 1–5: chỉ chủ đơn, đơn Completed (State Pattern: canReview), mỗi đơn 1 lần; cập nhật điểm công ty trong cùng transaction.
reviewRouter.post('/rescue-requests/:id/review', ...requireRole('USER'), (req, res) => {
  const id = Number(req.params.id);
  const request = findRequest(res, id);
  const db = getDb();
  const ctx = loadRescueRequest(db, id)!;
  if (!ctx.canReview()) throw new InvalidTransitionError(ctx.status, 'review');
  if (request.reviewed) throw new HttpError(409, 'CONFLICT', 'Bạn đã đánh giá đơn cứu hộ này.');
  check(validateReview(req.body));
  const comment = typeof req.body.comment === 'string' && req.body.comment.trim() ? req.body.comment.trim() : null;
  const reviewId = transaction(db, () => {
    const rid = Number(db.prepare('INSERT INTO reviews (request_id, user_id, company_id, stars, comment) VALUES (?, ?, ?, ?, ?)')
      .run(id, getAuth(res).userId, request.company.id, req.body.stars, comment).lastInsertRowid);
    refreshCompanyRating(db, request.company.id);
    return rid;
  });
  res.status(201).json({ review: findReview(db, reviewId) });
});

// Đánh giá của một công ty, mới nhất trước; đánh giá bị ẩn chỉ ADMIN thấy.
reviewRouter.get('/companies/:id/reviews', requireAuth, (req, res) => {
  const db = getDb();
  const companyId = Number(req.params.id);
  if (!db.prepare('SELECT 1 FROM rescue_companies WHERE id = ?').get(companyId)) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công ty');
  const hidden = getAuth(res).role === 'ADMIN' ? '' : 'AND rv.is_hidden = 0';
  res.json({ items: db.prepare(`${REVIEW_SELECT} WHERE rv.company_id = ? ${hidden} ORDER BY rv.created_at DESC, rv.id DESC`).all(companyId).map(toReview) });
});
