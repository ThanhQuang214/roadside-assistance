# M2 – Tuần 3: Hệ thống Đánh giá & Phản hồi

Hệ thống hỗ trợ sự cố xe trên đường · Người phụ trách: M2 · Use Case: **UC06 Đánh giá chất lượng dịch vụ**.
Hợp đồng: [api-contract.md §1.4, §2, §3.7](../contracts/api-contract.md) · Bảng `reviews`, cột `rescue_companies.rating_avg / rating_count` trong [schema.sql](../contracts/schema.sql).
Lớp phân tích: `ReviewForm` (boundary), `ReviewController` (control), `Review`, `RescueCompany`, `RescueRequest` (entity).

Sơ đồ viết bằng Mermaid (dán vào <https://mermaid.live> để xuất PNG cho báo cáo).

---

## 1. Mã nguồn

| File | Lớp thiết kế | Nội dung |
|---|---|---|
| [`src/feedback-chat/review.api.ts`](../../src/feedback-chat/review.api.ts) | `ReviewController`, `ReviewStore` | `POST /api/rescue-requests/:id/review`, `GET /api/companies/:id/reviews`; `refreshCompanyRating()`, `REVIEW_SELECT`, `findReview()` (M3 dùng lại cho kiểm duyệt) |
| [`src/feedback-chat/feedback-validation.ts`](../../src/feedback-chat/feedback-validation.ts) | `FeedbackValidator` | `validateReview` (sao 1–5, nhận xét ≤ 500) – dùng chung API và form |
| [`src/feedback-chat/reviews.tsx`](../../src/feedback-chat/reviews.tsx) | `ReviewForm`, `CompanyReviewsDialog`, `Stars` | Form đánh giá trên S04; hộp thoại xem đánh giá công ty trên S03 |
| [`src/rescue-request/TrackRequestPage.tsx`](../../src/rescue-request/TrackRequestPage.tsx) | `RescueDetailView` (S04) | Hiện `ReviewForm` khi đơn Hoàn tất và chưa đánh giá |
| [`src/rescue-request/CreateRequestPage.tsx`](../../src/rescue-request/CreateRequestPage.tsx) | `RescueRequestForm` (S03) | Nút "★ 4.5 (12 đánh giá)" mở `CompanyReviewsDialog` |
| [`src/shared/db.ts`](../../src/shared/db.ts) | `transaction()` | Helper BEGIN/COMMIT/ROLLBACK dùng chung |
| [`src/feedback-chat/feedback.test.ts`](../../src/feedback-chat/feedback.test.ts), [`feedback.ui.test.tsx`](../../src/feedback-chat/feedback.ui.test.tsx) | Test | API và form đánh giá |

---

## 2. Biểu đồ trình tự – UC06 (gồm ngoại lệ chưa hoàn tất, đã đánh giá, dữ liệu sai)

```mermaid
sequenceDiagram
  autonumber
  actor A2 as Người gặp sự cố (A2)
  participant V as RescueDetailView (S04) + ReviewForm
  participant RC as ReviewController
  participant S as RescueRequestStore
  participant CTX as RescueRequestContext
  participant DB as SQLite

  V->>RC: GET /rescue-requests/:id (polling tới khi đơn kết thúc)
  RC-->>V: { request: Completed, reviewed: false }
  V->>V: Hiện khối "Đánh giá <công ty>"
  A2->>V: Chọn số sao (1–5), nhập nhận xét (không bắt buộc), "Gửi đánh giá"
  V->>V: validateReview (chưa chọn sao → lỗi dưới nhóm sao, không gọi API)
  V->>RC: POST /rescue-requests/:id/review { stars, comment? }
  RC->>S: findRequest(id) – không phải chủ đơn → 404
  RC->>CTX: loadRescueRequest → canReview()?
  alt Đơn chưa Completed
    CTX-->>RC: false
    RC-->>V: 409 INVALID_STATE_TRANSITION "Không thể đánh giá vì đơn … đang ở trạng thái …"
  else Đã có đánh giá
    RC-->>V: 409 CONFLICT "Bạn đã đánh giá đơn cứu hộ này."
  else Sao/nhận xét sai
    RC-->>V: 400 VALIDATION_ERROR (field stars / comment) → lỗi dưới ô
  else Hợp lệ
    RC->>DB: BEGIN
    RC->>DB: INSERT reviews (request_id UNIQUE)
    RC->>DB: UPDATE rescue_companies SET rating_avg = AVG(sao hiển thị), rating_count = COUNT(...)
    RC->>DB: COMMIT
    RC-->>V: 201 { review }
    V->>RC: GET /rescue-requests/:id → reviewed: true
    V->>V: Toast "Đã gửi đánh giá" → thay form bằng "Bạn đã đánh giá đơn này"
  end
  Note over V,RC: S03 (UC03 bước 5): chạm "★ 4.5 (12 đánh giá)" → GET /companies/:id/reviews → CompanyReviewsDialog (không gồm đánh giá bị ẩn)
```

---

## 3. Thiết kế lớp (Design Class)

```mermaid
classDiagram
  direction LR
  class ReviewForm {
    <<boundary – S04>>
    -stars: 0..5
    -comment: string
    +submit()
  }
  class CompanyReviewsDialog {
    <<boundary – S03>>
    +companyId
  }
  class ReviewController {
    <<control – review.api.ts>>
    +createReview(requestId, stars, comment) Review
    +listCompanyReviews(companyId) Review[]
  }
  class ReviewStore {
    <<control – review.api.ts>>
    +findReview(db, id) Review
    +refreshCompanyRating(db, companyId)
  }
  class FeedbackValidator {
    +validateReview(body) FieldError
  }
  class RescueRequestContext {
    <<State Pattern>>
    +canReview() boolean
  }
  class Review {
    <<entity>>
    +id
    +requestId (UNIQUE)
    +stars: 1..5
    +comment
    +isHidden
    +createdAt
  }
  class RescueCompany {
    <<entity>>
    +ratingAvg: number or null
    +ratingCount: number
  }
  class RescueRequest {
    <<entity>>
    +status
    +reviewed: boolean
  }
  ReviewForm --> ReviewController : POST /review
  CompanyReviewsDialog --> ReviewController : GET /companies/:id/reviews
  ReviewForm ..> FeedbackValidator
  ReviewController ..> FeedbackValidator
  ReviewController --> RescueRequestContext : canReview()
  ReviewController --> ReviewStore
  ReviewStore --> Review
  ReviewStore --> RescueCompany : tính lại điểm
  Review "0..1" --> "1" RescueRequest
  Review "*" --> "1" RescueCompany
```

**Quyết định thiết kế – tính lại điểm thay vì cộng dồn:** `refreshCompanyRating` chạy `AVG/COUNT` trên các đánh giá `is_hidden = 0` sau mỗi thay đổi, trong cùng transaction. Cộng dồn (`(avg × n + sao) / (n + 1)`) nhanh hơn nhưng sai lệch khi Admin ẩn / xóa đánh giá (UC11, M3); số đánh giá mỗi công ty nhỏ nên tính lại rẻ. Hàm được export để M3 dùng chung.

---

## 4. Đặc tả màn hình

### 4.1 S04 – khối "Đánh giá" (mobile 390, hiện khi `status = Completed` và `reviewed = false`)

Từ API 2.2, chỉ công ty xác nhận đã nhận đủ tiền mới đưa đơn sang Completed. Khi còn AwaitingPayment, kể cả khi khách đã báo trả, API đánh giá trả 409. Đánh giá là tùy chọn và không thay đổi trạng thái đơn.

| Control | Loại | Quy tắc / Sự kiện |
|---|---|---|
| Nhóm 5 sao | Radio group, mỗi sao 48 × 48 px, nhãn đọc màn hình "4 sao – Tốt" | Chạm chọn; dưới nhóm hiện "4/5 – Tốt". Chưa chọn mà bấm Gửi → "Vui lòng chọn số sao từ 1 đến 5." |
| Nhận xét | Textarea, không bắt buộc | Tối đa 500 ký tự, bộ đếm "n/500 ký tự" |
| Gửi đánh giá | Primary, full width | Đang gửi → "Đang gửi đánh giá…" (khóa nút). Thành công → toast "Đã gửi đánh giá. Cảm ơn bạn!", form thay bằng banner "Bạn đã đánh giá đơn này". Lỗi 409/mạng → banner đỏ trong form, giữ sao + nhận xét |

### 4.2 S03 – xem đánh giá khi chọn công ty

| Control | Quy tắc |
|---|---|
| "★ 4.5 (12 đánh giá)" trên thẻ công ty | Chỉ hiện khi đã có đánh giá; chạm mở hộp thoại, không đổi lựa chọn công ty |
| Hộp thoại "Đánh giá · <công ty>" | Danh sách mới nhất trước: sao, thời gian, nhận xét, tên khách; "Chưa có đánh giá nào." khi rỗng; đóng bằng "Đóng" hoặc Esc |

---

## 5. Kết quả kiểm thử

| Test | Nội dung | Kết quả |
|---|---|---|
| `feedback.test.ts` – UC06 | Đơn InProgress → 409 (thông báo nêu "Đang xử lý"); đơn người khác → 404; COMPANY → 403; sao 6 / sao dạng chuỗi / nhận xét 501 ký tự → 400 đúng `field`; tạo thành công (nhận xét được trim), đánh giá lại → 409 CONFLICT; 2 đánh giá 5★ + 2★ → `ratingAvg 3.5, ratingCount 2`; danh sách mới nhất trước; công ty không tồn tại → 404 | pass |
| `feedback.ui.test.tsx` – ReviewForm | Chưa chọn sao → lỗi, không gọi API; lỗi máy chủ → banner, không đóng form; gửi lại → body `{ stars: 4, comment }`, gọi `onDone` | pass |

---

## 6. Việc còn mở

1. Công ty chưa có màn xem / phản hồi đánh giá của mình (C-01 chỉ hiện điểm trung bình) – đề xuất nếu cần cho demo.
2. Tên khách hiện đầy đủ trong danh sách đánh giá công khai; có thể rút gọn (vd. "Nguyễn V. A.") nếu nhóm muốn bảo vệ riêng tư hơn.
