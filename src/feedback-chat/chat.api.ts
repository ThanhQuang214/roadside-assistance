// UC07 Trao đổi thông tin theo mã đơn cứu hộ (ChatController – M4) – api-contract.md §3.7. Mount tại '/api'.
// Không dùng WebSocket: client polling GET …/messages?afterId=<id tin cuối> (3 giây/lần).
import { Router } from 'express';
import { getDb } from '../shared/db.ts';
import { HttpError } from '../shared/http.ts';
import { getAuth } from '../auth/auth-middleware.ts';
import { check, findRequest, requireRequestViewer } from '../rescue-request/rescue-store.ts';
import { ACTIVE_STATUSES } from '../rescue-request/rescue-validation.ts';
import { validateMessage } from './feedback-validation.ts';

export const chatRouter = Router();

export type Message = { id: number; requestId: number; senderUserId: number; content: string; createdAt: string; readAt: string | null };
export type MessageList = { items: Message[]; lastReadOutgoingId: number | null };

const MESSAGE_SELECT = `SELECT id, request_id AS requestId, sender_user_id AS senderUserId, content, created_at AS createdAt, read_at AS readAt
  FROM messages`;

// Chủ đơn hoặc công ty được giao (đơn khác → 404). Lấy tin mới hơn afterId và đánh dấu đã đọc tin của bên kia.
chatRouter.get('/rescue-requests/:id/messages', ...requireRequestViewer, (req, res) => {
  const id = Number(req.params.id);
  findRequest(res, id);
  const afterId = Number(req.query.afterId ?? 0);
  if (!Number.isInteger(afterId) || afterId < 0) throw new HttpError(400, 'VALIDATION_ERROR', 'afterId không hợp lệ.', { field: 'afterId' });
  const db = getDb();
  const userId = getAuth(res).userId;
  db.prepare(`UPDATE messages SET read_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE request_id = ? AND sender_user_id <> ? AND read_at IS NULL`).run(id, userId);
  const items = db.prepare(`${MESSAGE_SELECT} WHERE request_id = ? AND id > ? ORDER BY id`).all(id, afterId);
  // Mốc đã đọc độc lập với afterId để thấy cập nhật của tin đã tải trước đó.
  const lastRead = db.prepare(`SELECT id FROM messages
    WHERE request_id = ? AND sender_user_id = ? AND read_at IS NOT NULL ORDER BY id DESC LIMIT 1`).get(id, userId);
  res.json({ items, lastReadOutgoingId: lastRead?.id ?? null });
});

// Còn được gửi khi chờ thanh toán. Sau khi kết thúc chỉ xem lại lịch sử.
chatRouter.post('/rescue-requests/:id/messages', ...requireRequestViewer, (req, res) => {
  const id = Number(req.params.id);
  const request = findRequest(res, id);
  if (!ACTIVE_STATUSES.includes(request.status)) throw new HttpError(409, 'CONFLICT', 'Đơn cứu hộ đã kết thúc, không thể gửi thêm tin nhắn.');
  check(validateMessage(req.body?.content));
  const db = getDb();
  const messageId = db.prepare('INSERT INTO messages (request_id, sender_user_id, content) VALUES (?, ?, ?)')
    .run(id, getAuth(res).userId, req.body.content.trim()).lastInsertRowid;
  res.status(201).json({ message: db.prepare(`${MESSAGE_SELECT} WHERE id = ?`).get(messageId) });
});
