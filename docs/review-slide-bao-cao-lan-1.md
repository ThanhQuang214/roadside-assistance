# Phản hồi & Hướng dẫn Chỉnh sửa Slide Báo cáo Tiến độ Lần 1 (`bao_cao_tien_do_lan_1`)

Tài liệu này dùng để gửi cho agent cập nhật lại bộ slide báo cáo tiến độ lần 1.  
**Mục tiêu chỉnh sửa:** Chuyển trọng tâm từ *"mô tả chức năng + liệt kê tech stack"* sang đúng tinh thần môn **Thiết kế và Xây dựng Phần mềm** (phương pháp phân tích–thiết kế, Design Patterns, xử lý đồng thời, toàn vẹn dữ liệu và sơ đồ UML trực quan).

---

## 1. Các điểm lệch cần sửa ngay (Đối chiếu mã nguồn thực tế trên `main`)

| Vị trí | Nội dung hiện tại (chưa chính xác) | Sửa lại theo mã nguồn thực tế |
| :--- | :--- | :--- |
| **Slide 2** | Nêu 3 Actor (`USER`, `COMPANY`, `ADMIN`) | Có **5 Actor**: 3 tác nhân con người (`USER`, `COMPANY`, `ADMIN`) và **2 hệ thống ngoài** (`S1 – Dịch vụ AI phân loại sự cố`, `S2 – Bản đồ/GPS OpenStreetMap & OSRM`). |
| **Slide 3** | Ghi `schema.sql` có `10 bảng` | Thực tế `docs/contracts/schema.sql` có **11 bảng** (`service_types`, `vehicle_types`, `users`, `rescue_companies`, `rescue_services`, `rescue_vehicles`, `rescue_requests`, `incident_classifications`, `payment_records`, `reviews`, `messages`). |
| **Slide 5, 6** | Mô tả chung tên Pattern | Cần nêu đúng tên lớp/interface và cơ chế cài đặt thực tế (chi tiết ở mục 3). |

---

## 2. Định hướng trọng tâm mới cho toàn bộ bộ slide

1. **Giảm liệt kê màn hình/tech stack, tăng chiều sâu kỹ thuật:** Tech stack và danh sách màn hình chỉ cần tóm gọn; phần lớn thời lượng phải giải thích **tại sao thiết kế như vậy** và **hệ thống xử lý logic chuyên biệt ra sao**.
2. **Bổ sung sơ đồ trực quan:** Mỗi slide thiết kế cốt lõi (Slide 3, 5, 6) cần gắn sơ đồ kiến trúc / UML lấy từ `docs/design/` thay vì chỉ trình bày văn bản.
3. **Nhấn mạnh 4 trụ cột Thiết kế & Xây dựng Phần mềm đã cài đặt:**
   * Phân tích **Boundary – Control – Entity (BCE)** & **Vertical Slicing** + **Single Source of Truth (`docs/contracts/`)**.
   * **Design Patterns:** `State` + `Flyweight` (`RescueRequestContext`), `Strategy` (`IMatchingStrategy`, `IEtaEstimator`), `Subsystem Interface` (`IMapsSubsystem`).
   * **Xử lý đồng thời (Concurrency Control):** Khóa lạc quan (Optimistic Locking) ở cả đơn cứu hộ và thẩm định công ty.
   * **Toàn vẹn dữ liệu & Bảo mật nghiệp vụ:** Server-authoritative, chống IDOR, chặn xóa cứng, chia sẻ validation Isomorphic (FE–BE).

---

## 3. Nội dung cần chỉnh sửa chi tiết theo từng Slide

### Slide 2: Bối cảnh Bài toán & Định hướng Thiết kế
* **Cập nhật 5 Actors:** 3 tác nhân con người (`USER`, `COMPANY`, `ADMIN`) + **2 hệ thống ngoài (`S1 – AI`, `S2 – OpenStreetMap/OSRM`)**.
* **Định hướng thiết kế:** Từ Use Case chuẩn nghiệp vụ → tách lớp **Boundary – Control – Entity (BCE)** → tổ chức mã theo **Vertical Slicing** và áp dụng nguyên lý **SOLID** (Dependency Inversion, Open/Closed) thông qua các Design Patterns.

### Slide 3: Kiến trúc Hệ thống & Chia sẻ Validation
* **Sửa số bảng:** `11 bảng` trong `docs/contracts/schema.sql`.
* **Chèn sơ đồ:** Sơ đồ kiến trúc tổng thể (nguồn: `docs/design/M1-tuan1-kien-truc.md` – mục 1) thể hiện luồng phụ thuộc một chiều về `src/shared` và giao tiếp `S1`/`S2`.
* **Bổ sung điểm Xây dựng Phần mềm:** **Isomorphic Validation** (`auth-validation.ts`, `company-validation.ts`, `rescue-validation.ts`) — hàm kiểm tra thuần dùng chung giữa React form và Express API, ánh xạ lỗi theo `{ details: { field } }`.

### Slide 5: Thiết kế Chi tiết — State Pattern, Flyweight & Xử lý Đồng thời
* **Cấu trúc lớp (`src/shared/state/rescue-request-state.ts`):**
  * `RescueRequestContext` ủy quyền toàn bộ hành vi chuyển trạng thái cho `RescueState`.
  * `BaseState` mặc định chặn mọi thao tác (`deny()` → ném `InvalidTransitionError` / HTTP `409`); 6 lớp con (`PendingState`, `AcceptedState`, `InProgressState`, `CompletedState`, `CancelledState`, `RejectedState`) chỉ override thao tác hợp lệ.
  * Áp dụng **Flyweight**: 6 lớp State không giữ dữ liệu riêng nên dùng chung 1 instance mỗi lớp (`STATES`); dữ liệu nằm ở `RescueRequestContext.data`.
  * Tách quyền sau hoàn tất (`canRecordPayment()`, `canReview()`) khỏi tập trạng thái để tránh phình số lượng trạng thái.
* **Xử lý xung đột đồng thời (2 điểm khóa nguyên tử trong SQLite):**
  1. `saveRescueRequest(db, ctx, expectedStatus)`: `UPDATE ... WHERE id = ? AND status = ?` (chống User hủy đúng lúc Company nhận → `409 INVALID_STATE_TRANSITION`).
  2. `decide()` trong `src/company-management/admin.api.ts`: `UPDATE ... WHERE id = ? AND approval_status = 'Pending'` (chống 2 Admin duyệt/từ chối cùng lúc → `409 CONFLICT`).
* **Chèn sơ đồ:** State Diagram + Class Diagram của State Pattern (nguồn: `docs/design/M1-tuan1-kien-truc.md` – mục 2.1, 2.2).

### Slide 6: Thiết kế Chi tiết — Strategy Pattern, Subsystem Interface & Fallback
* **Strategy Pattern (`src/shared/strategy/`):**
  * `CompanyMatcher` (Context) hoán đổi runtime 3 chiến lược cài `IMatchingStrategy`: `NearestDistanceStrategy`, `HighestRatingStrategy`, `WeightedScoreStrategy` (chuẩn hóa min–max `[0, 1]` với trọng số mặc định `0.5 ETA + 0.3 rating + 0.2 giá`).
  * `IEtaEstimator` tách biệt cách ước tính thời gian: `MapsEtaEstimator` (`ceil(10 + phút_lái * 1.5)`) vs `AverageSpeedEtaEstimator` (`30 km/h`, hệ số đường vòng `1.3`, chuẩn bị `10 phút`).
* **Subsystem Interface (`src/matching-ai/maps-subsystem.ts`):**
  * `IMapsSubsystem` / `OsrmMapsSubsystem` đóng gói Actor ngoài `S2`; dùng OSRM Table API (`routeMany`) để tính cho cả danh sách trạm trong **1 request duy nhất** thay vì gọi N lần.
* **Cơ chế dự phòng (Graceful Degradation):** OSRM lỗi hoặc quá `3000ms` → fallback sang `AverageSpeedEtaEstimator` (theo từng trạm hoặc toàn danh sách); `/api/ai/classify` trả `503` → UI chuyển sang luồng chọn tay.
* **Chèn sơ đồ:** Class Diagram Strategy & Subsystem (nguồn: `docs/design/M1-tuan1-kien-truc.md` – mục 3 và `docs/design/M1-tuan2-ghep-noi-maps.md` – mục 2.1).

### Slide 7: Kỹ thuật Xây dựng Hệ thống — Toàn vẹn Dữ liệu, Bảo mật & Trải nghiệm
*(Thu gọn phần liệt kê danh sách màn hình thành 1 khối tóm tắt ngắn; dành phần chính cho 3 cơ chế kỹ thuật bên dưới)*
1. **Server-authoritative (Không tin dữ liệu client):** Khi `POST /api/rescue-requests`, server tự truy vấn lại giá niêm yết (`estimatedPrice`), tự tính lại `distanceKm`, đồng thời kiểm tra lại công ty `Approved`, gói `isActive = 1` và khoảng cách nằm trong `service_radius_km`.
2. **Toàn vẹn dữ liệu & Bảo mật nghiệp vụ:**
   * Chặn xóa cứng gói dịch vụ đã có đơn cứu hộ (`409 CONFLICT`, hướng dẫn chuyển `isActive = false` để bảo toàn lịch sử).
   * Chống dò tìm dữ liệu (IDOR): truy cập đơn/gói không thuộc quyền trả `404 NOT_FOUND` (không lộ sự tồn tại).
   * An toàn upload (`multer`): đổi tên file thành UUID theo MIME type cho phép (`jpg`, `png`, `webp`, `pdf` ≤ 5 MB) + header `X-Content-Type-Options: nosniff` tránh thực thi HTML cùng origin.
3. **Đồng bộ giao diện & Polling (`src/shared/ui/`):** `usePolling` (5s/lần) tự dừng khi tab trình duyệt ẩn hoặc đơn đã kết thúc; giữ nguyên dữ liệu form khi lỗi mạng/validation.

