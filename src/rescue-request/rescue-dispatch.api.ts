// UC09 và UC15. Cùng một đơn chỉ có một báo giá, kể cả khi bằng giá niêm yết.
import { Router } from 'express';
import { getAuth, requireApprovedCompany, requireRole } from '../auth/auth-middleware.ts';
import { check, confirmCompleted, requireRequestViewer, transition } from './rescue-store.ts';
import { validateEta, validatePrice, validateReason } from './rescue-validation.ts';

export const dispatchRouter = Router();

function checkFields(body: unknown, allowed: string[] = []) {
  if (body === undefined) return;
  const field = body && typeof body === 'object' && !Array.isArray(body)
    ? Object.keys(body).find(key => !allowed.includes(key)) : 'body';
  if (field !== undefined) check({ field, message: 'Yêu cầu chứa trường không được phép.' });
}

dispatchRouter.post('/:id/quote', ...requireApprovedCompany, (req, res) => {
  checkFields(req.body, ['price', 'etaMinutes']);
  check(validateEta(req.body?.etaMinutes));
  check(validatePrice(req.body?.price));
  res.json({ request: transition(res, Number(req.params.id), 'quote', ctx => ctx.quote(req.body.price, Number(req.body.etaMinutes))) });
});

dispatchRouter.post('/:id/approve-quote', ...requireRole('USER'), (req, res) => {
  checkFields(req.body, ['price']);
  check(validatePrice(req.body?.price));
  res.json({ request: transition(res, Number(req.params.id), 'approve', ctx => ctx.approve(getAuth(res).userId, req.body.price)) });
});

dispatchRouter.post('/:id/decline-quote', ...requireRole('USER'), (req, res) => {
  checkFields(req.body);
  res.json({ request: transition(res, Number(req.params.id), 'decline', ctx => ctx.decline()) });
});

// Trước khi báo giá là từ chối đơn, sau khi báo giá là rút đề nghị.
dispatchRouter.post('/:id/reject', ...requireApprovedCompany, (req, res) => {
  checkFields(req.body, ['reason']);
  check(validateReason(req.body?.reason));
  res.json({ request: transition(res, Number(req.params.id), 'reject', (ctx) => ctx.reject(req.body.reason.trim())) });
});

// Bước 5: bắt đầu triển khai cứu hộ.
dispatchRouter.post('/:id/start', ...requireApprovedCompany, (req, res) => {
  checkFields(req.body);
  res.json({ request: transition(res, Number(req.params.id), 'start', (ctx) => ctx.start()) });
});

// 5a: cập nhật ETA khi Accepted / InProgress.
dispatchRouter.patch('/:id/eta', ...requireApprovedCompany, (req, res) => {
  checkFields(req.body, ['etaMinutes']);
  check(validateEta(req.body?.etaMinutes));
  res.json({ request: transition(res, Number(req.params.id), 'updateEta', (ctx) => ctx.updateEta(Number(req.body.etaMinutes))) });
});

dispatchRouter.post('/:id/complete', ...requireApprovedCompany, (req, res) => {
  checkFields(req.body);
  res.json({ request: transition(res, Number(req.params.id), 'complete', ctx => ctx.complete()) });
});

// Vai trò trong phiên quyết định bên xác nhận. Client không chỉ định số tiền, nguồn hay trạng thái.
dispatchRouter.put('/:id/payment', ...requireRequestViewer, (req, res) => {
  checkFields(req.body);
  const action = getAuth(res).role === 'COMPANY' ? 'confirmPayment' : 'reportPayment';
  res.json({ request: confirmCompleted(res, Number(req.params.id), action) });
});

dispatchRouter.put('/:id/service-received', ...requireRole('USER'), (req, res) => {
  checkFields(req.body);
  res.json({ request: confirmCompleted(res, Number(req.params.id), 'receiveService') });
});
