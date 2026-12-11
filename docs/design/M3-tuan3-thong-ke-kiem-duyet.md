# M3 – Tuần 3: Dashboard Báo cáo & Kiểm duyệt của Admin

Hệ thống hỗ trợ sự cố xe trên đường · Người phụ trách: M3 · Use Case: **UC12 Thống kê vận hành**, **UC11 Kiểm duyệt nội dung**.
Hợp đồng: [api-contract.md §3.6, §3.7](../contracts/api-contract.md) (1.2 chốt `Stats`, thêm `GET /admin/reviews`) · Bảng `rescue_requests`, `incident_classifications`, `rescue_companies`, `reviews` trong [schema.sql](../contracts/schema.sql).
Lớp phân tích: `AdminStatsView`, `ReviewModerationView` (boundary), `AdminStatsController`, `AdminReviewController` (control).

Sơ đồ viết bằng Mermaid (dán vào <https://mermaid.live> để xuất PNG cho báo cáo).

---

## 1. Mã nguồn

| File | Lớp thiết kế | Nội dung |
|---|---|---|
| [`src/company-management/admin.api.ts`](../../src/company-management/admin.api.ts) | `AdminStatsController`, `AdminReviewController` | `GET /api/admin/stats`; `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id`, `DELETE /api/admin/reviews/:id` (cùng router UC10, `requireRole('ADMIN')` cho cả router) |
| [`src/feedback-chat/review.api.ts`](../../src/feedback-chat/review.api.ts) | `ReviewStore` (của M2) | Dùng lại `REVIEW_SELECT`, `findReview`, `refreshCompanyRating` – một chỗ duy nhất tính điểm trung bình |
| [`src/company-management/AdminStatsPage.tsx`](../../src/company-management/AdminStatsPage.tsx) | `AdminStatsView` | Màn hình AD-02 `/admin/stats` |
| [`src/company-management/ReviewModerationPage.tsx`](../../src/company-management/ReviewModerationPage.tsx) | `ReviewModerationView` | Màn hình AD-03 `/admin/reviews` |
| [`src/company-management/AdminShell.tsx`](../../src/company-management/AdminShell.tsx) | – | Sidebar phân hệ quản trị dùng chung AD-01/02/03 (AD-01 chuyển sang dùng) |
| [`src/feedback-chat/feedback.test.ts`](../../src/feedback-chat/feedback.test.ts), [`feedback.ui.test.tsx`](../../src/feedback-chat/feedback.ui.test.tsx) | Test | API thống kê, kiểm duyệt; UI hai màn hình |

---

## 2. Biểu đồ trình tự

### 2.1 UC12 – Thống kê vận hành

```mermaid
sequenceDiagram
  autonumber
  actor A4 as Quản trị viên (A4)
  participant V as AdminStatsView (AD-02)
  participant SC as AdminStatsController
  participant DB as SQLite

  A4->>V: Mở "Thống kê vận hành" (hoặc bấm "Làm mới")
  V->>SC: GET /admin/stats
  SC->>DB: COUNT rescue_requests GROUP BY status
  SC->>SC: điền 0 cho trạng thái thiếu → completionRate = Completed / (Completed + Cancelled + Rejected)
  SC->>DB: COUNT đơn theo service_types (LEFT JOIN – đủ 6 loại)
  SC->>DB: COUNT incident_classifications GROUP BY incident_type
  SC->>DB: COUNT rescue_companies GROUP BY approval_status
  SC->>DB: COUNT / SUM(is_hidden) / AVG(stars hiển thị) FROM reviews
  SC-->>V: 200 Stats
  V->>V: 4 thẻ số liệu + 4 bảng thanh ngang (nhãn, số, %)
  alt Lỗi mạng / máy chủ
    SC--xV: lỗi
    V->>V: Banner đỏ, giữ số liệu cũ (nếu có), "Làm mới" để thử lại
  end
```

### 2.2 UC11 – Kiểm duyệt nội dung đánh giá

```mermaid
sequenceDiagram
  autonumber
  actor A4 as Quản trị viên (A4)
  participant V as ReviewModerationView (AD-03)
  participant RC as AdminReviewController
  participant RS as ReviewStore
  participant DB as SQLite

  A4->>V: Mở "Kiểm duyệt đánh giá", lọc Tất cả / Đang hiển thị / Đã ẩn
  V->>RC: GET /admin/reviews?isHidden=…
  RC-->>V: { items: Review[] } (kèm công ty, khách, đơn)
  alt Ẩn / Hiện lại (đảo ngược được)
    A4->>V: "Ẩn" trên đánh giá vi phạm
    V->>RC: PATCH /admin/reviews/:id { isHidden: true }
    RC->>RS: findReview (không có → 404)
    RC->>DB: BEGIN → UPDATE reviews SET is_hidden → refreshCompanyRating(companyId) → COMMIT
    RC-->>V: { review } → toast "Đã ẩn đánh giá #id", tải lại danh sách
  else Xóa vĩnh viễn
    A4->>V: "Xóa" → ConfirmDialog "Xóa vĩnh viễn"
    V->>RC: DELETE /admin/reviews/:id
    RC->>DB: BEGIN → DELETE reviews → refreshCompanyRating(companyId) → COMMIT
    RC-->>V: 204 → toast "Đã xóa đánh giá #id", tải lại
  end
  Note over V,RC: Đánh giá vừa bị Admin khác xóa → 404 → banner + tải lại danh sách. Người dùng (S03) không còn thấy đánh giá đã ẩn → điểm trung bình công ty đổi ngay.
```

---

## 3. Thiết kế lớp (Design Class)

```mermaid
classDiagram
  direction LR
  class AdminShell {
    <<boundary – sidebar AD-01/02/03>>
  }
  class AdminStatsPage {
    <<boundary – AD-02 AdminStatsView>>
    -stats: Stats
    +load()
  }
  class Tile
  class BarList {
    +rows: label, value
  }
  class ReviewModerationPage {
    <<boundary – AD-03 ReviewModerationView>>
    -filter: all / visible / hidden
    +toggleHidden(review)
    +remove(review)
  }
  class AdminStatsController {
    <<control – admin.api.ts>>
    +getStats() Stats
  }
  class AdminReviewController {
    <<control – admin.api.ts>>
    +listReviews(isHidden?) Review[]
    +setHidden(id, isHidden) Review
    +deleteReview(id)
    -moderate(id, apply)
  }
  class ReviewStore {
    <<control – review.api.ts (M2)>>
    +findReview(db, id)
    +refreshCompanyRating(db, companyId)
  }
  class Stats {
    <<DTO>>
    +requests: total, byStatus, completionRate
    +serviceTypes[]
    +incidentTypes[]
    +companies
    +reviews: total, hidden, averageStars
  }
  class Review
  <<entity>> Review
  class RescueCompany
  <<entity>> RescueCompany
  class RescueRequest
  <<entity>> RescueRequest
  AdminStatsPage --> AdminShell
  ReviewModerationPage --> AdminShell
  AdminStatsPage *-- Tile
  AdminStatsPage *-- BarList
  AdminStatsPage --> AdminStatsController : GET /admin/stats
  ReviewModerationPage --> AdminReviewController : GET/PATCH/DELETE /admin/reviews
  AdminStatsController ..> Stats
  AdminStatsController ..> RescueRequest
  AdminStatsController ..> RescueCompany
  AdminReviewController --> ReviewStore
  ReviewStore --> Review
  ReviewStore --> RescueCompany
```

**Định nghĩa chỉ số** (ghi vào báo cáo):
- *Đơn đang mở* gồm Pending, Accepted, InProgress và AwaitingPayment. Chỉ tính Completed khi công ty xác nhận nhận đủ tiền.
- *Tỷ lệ hoàn thành* = số đơn Hoàn tất / số đơn **đã kết thúc** (Hoàn tất + Đã hủy + Bị từ chối). Không chia cho tổng đơn để đơn đang xử lý không kéo tỷ lệ xuống; `null` (hiện "–") khi chưa có đơn kết thúc.
- *Tần suất dịch vụ* = số đơn theo loại dịch vụ của gói được chọn, luôn đủ 6 loại (loại chưa có đơn = 0).
- *Điểm đánh giá trung bình* toàn hệ thống chỉ tính đánh giá đang hiển thị – nhất quán với `ratingAvg` từng công ty.

---

## 4. Đặc tả màn hình (desktop 1440, sidebar 240 px)

### 4.1 AD-02 – Thống kê vận hành (`/admin/stats`)

| Vùng | Nội dung / Quy tắc |
|---|---|
| Tiêu đề + "Làm mới" | Nút Secondary sm; đang tải → "Đang tải…" |
| 4 thẻ số liệu | Tổng số yêu cầu (+ số đã hoàn tất) · Tỷ lệ hoàn thành (%) · Đơn đang mở (+ số chờ thanh toán) · Điểm đánh giá TB "4.3 ★" (+ số hiển thị / bị ẩn) |
| 4 bảng thanh ngang | Theo trạng thái đơn · Tần suất dịch vụ · Loại sự cố · Công ty theo trạng thái hồ sơ. Một màu `primary` (một chuỗi số liệu → không cần chú giải), thanh mảnh 12 px bo 4 px đầu thanh; nhãn, số và % luôn hiện bằng chữ (là một `<table>` – đọc được bằng trình đọc màn hình); rê chuột hiện "nhãn: số" |
| Lỗi | Banner đỏ, bấm "Làm mới" để thử lại |

### 4.2 AD-03 – Kiểm duyệt đánh giá (`/admin/reviews`)

| Control | Quy tắc / Sự kiện |
|---|---|
| Bộ lọc "Hiển thị" | Tất cả / Đang hiển thị / Đã ẩn – đổi là tải lại |
| Bảng | Mã · Công ty · Khách hàng (+ mã đơn) · Sao · Nhận xét · Ngày gửi · Trạng thái (chip "Hiển thị" xanh / "Đã ẩn" đỏ) · Thao tác |
| "Ẩn" / "Hiện lại" | Secondary sm, thực hiện ngay (đảo ngược được), toast 3 giây |
| "Xóa" | Danger sm → ConfirmDialog nêu số sao, khách, công ty, "không thể khôi phục" → "Xóa vĩnh viễn" |
| Lỗi | Banner đỏ + "Tải lại" |

---

## 5. Kết quả kiểm thử

| Test | Nội dung | Kết quả |
|---|---|---|
| `feedback.test.ts` – UC12 | Chưa có dữ liệu → total 0, completionRate null. 7 đơn (3 Hoàn tất, 1 Hủy, 1 Từ chối, 1 Pending, 1 Chờ thanh toán) → completionRate 0.6, đủ 7 trạng thái. TIRE 7 đơn đứng đầu, đủ 6 loại dịch vụ. Loại sự cố đếm đúng, công ty theo trạng thái, USER → 403 | pass |
| `feedback.test.ts` – UC11 | 3 đánh giá (5, 1, 4★) → 3.33; ẩn 1★ → 4.5, người dùng chỉ thấy 2, Admin thấy 3; lọc `isHidden`; `isHidden` không phải boolean → 400; 404; xóa → 204 rồi 4.0; xóa lại → 404; ẩn hết → `ratingAvg null, ratingCount 0`; USER → 403 | pass |
| `feedback.ui.test.tsx` | AD-02 hiện 75%, "4.3 ★", hàng "Vá / thay lốp 7 (70%)"; AD-03 "Ẩn" gọi PATCH + toast, "Xóa" chỉ gọi DELETE sau khi xác nhận | pass |

---

## 6. Việc còn mở

1. Lọc thống kê theo khoảng thời gian (tuần / tháng) – hiện tính trên toàn bộ dữ liệu.
2. Ghi lý do kiểm duyệt / nhật ký thao tác của Admin – schema chưa có bảng, cần M1 cập nhật nếu muốn.
3. Phân trang danh sách đánh giá khi dữ liệu lớn (contract MVP chưa phân trang).
