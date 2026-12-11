import express from 'express';
import { getDb } from './shared/db.ts';
import { errorHandler } from './shared/http.ts';
import { authRouter } from './auth/auth.api.ts';
import { companyRouter } from './company-management/company.api.ts';
import { adminRouter } from './company-management/admin.api.ts';
import { rescueRouter } from './rescue-request/rescue-request.api.ts';
import { dispatchRouter } from './rescue-request/rescue-dispatch.api.ts';
import { matchingAiRouter } from './matching-ai/matching.api.ts';
import { reviewRouter } from './feedback-chat/review.api.ts';
import { chatRouter } from './feedback-chat/chat.api.ts';

// Nếu migration lỗi, dừng trước khi mở cổng để /api/health không báo sẵn sàng.
getDb();

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Danh mục cố định (khởi tạo ở V1) – dùng chung cho mọi module.
app.get('/api/catalog/service-types', (_req, res) => {
  res.json({ items: getDb().prepare('SELECT id, code, name FROM service_types ORDER BY id').all() });
});
app.get('/api/catalog/vehicle-types', (_req, res) => {
  res.json({ items: getDb().prepare('SELECT id, code, name FROM vehicle_types ORDER BY id').all() });
});

// Mỗi module mount router của mình tại đây (1 dòng/module), ví dụ:
app.use('/api', authRouter);                          // M2 – src/auth (/auth/*, /uploads)
app.use('/api/rescue-requests', rescueRouter);        // M2 – src/rescue-request (tạo, xem, hủy)
app.use('/api/rescue-requests', dispatchRouter);      // M3 – src/rescue-request (nhận, từ chối, điều phối, thanh toán)
app.use('/api/companies', companyRouter);             // M3 – src/company-management
app.use('/api/admin', adminRouter);                   // M3 – src/company-management
app.use('/api', matchingAiRouter);                    // M1 – src/matching-ai (/matching/companies, /ai/classify)
app.use('/api', reviewRouter);                        // M2 – src/feedback-chat (/rescue-requests/:id/review, /companies/:id/reviews)
app.use('/api', chatRouter);                          // M4 – src/feedback-chat (/rescue-requests/:id/messages)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Không tìm thấy API' } });
});
app.use(errorHandler);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`API: http://localhost:${port}`));
