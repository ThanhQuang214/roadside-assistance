# Tóm tắt Tiến độ Dự án (Sau Tuần 2) – Ngữ cảnh Tạo Slide Báo cáo

Tài liệu này tóm gọn trạng thái thực tế trên nhánh `main` (đã hoàn thành **Tuần 1 + Tuần 2** theo `kehoach.md`), dành cho agent khác đọc để tổng hợp **slide báo cáo tiến độ lần đầu** (tập trung vào kiến trúc, tech stack, thiết kế cốt lõi, luồng đã chạy và các tài liệu có sẵn).

---

## 1. Mức độ hoàn thành so với `kehoach.md`

* **Đã hoàn thành & kiểm thử trên `main`:**
  * **Tuần 1 (Nền tảng & Danh mục):** Khởi tạo repo, khóa 3 file contract, cài đặt `State Pattern` & `Strategy Pattern`, hoàn thiện module Xác thực & phân quyền 3 vai trò (`USER`, `COMPANY`, `ADMIN`), Quản lý công ty & Admin thẩm định, bộ UI Kit & Bản đồ dùng chung.
  * **Tuần 2 (Luồng nghiệp vụ lõi End-to-End):** Hoàn thiện `MapsSubsystem` (OSRM) + Matching Engine, luồng Người gặp sự cố (gửi yêu cầu → ghép nối → theo dõi polling 5s → hủy đơn) và luồng Công ty (tiếp nhận → ETA → xử lý → hoàn tất + ghi thanh toán).
* **Chưa triển khai (thuộc Tuần 3–4):** AI phân loại sự cố (`S1` Python/FastAPI – hiện `/api/ai/classify` trả `503` để chạy luồng fallback chọn tay), Đánh giá (`UC06`), Chat (`UC07`), Thống kê & Kiểm duyệt Admin (`UC11–UC12`), Cẩm nang sự cố.

---

## 2. Tech Stack & Kiến trúc tổng quát (Dùng cho Slide Kiến trúc / Công nghệ)

| Thành phần | Công nghệ đã chọn | Ghi chú triển khai |
| :--- | :--- | :--- |
| **Ngôn ngữ** | TypeScript (Full-stack) | Kiểu dữ liệu dùng chung giữa API và UI |
| **Backend** | Node.js ≥ 22.18 + Express 5 | Chạy `.ts` trực tiếp; kiến trúc 3 tầng theo lát cắt dọc (Vertical Slicing) |
| **CSDL** | SQLite (`node:sqlite`) | File `data/app.db` tự tạo từ `docs/contracts/schema.sql` (11 bảng) |
| **Frontend** | React 19 + Vite + React Router + Tailwind CSS v4 | Mobile-first cho Người dùng (`390px`), Desktop cho Công ty & Admin (`1440px`) |
| **Bản đồ (S2)** | Leaflet + `react-leaflet` + OpenStreetMap + OSRM | OSRM Table API tính quãng đường/ETA; lỗi/quá 3s tự fallback đường chim bay |
| **Xác thực & Upload** | JWT + `bcryptjs` + `multer` | Phân quyền 3 vai trò; upload ảnh/giấy phép ≤ 5 MB |
| **Thời gian thực** | Polling 5 giây/lần (`usePolling`) | Dừng polling khi tab ẩn hoặc đơn đã kết thúc |

**Quy chuẩn thiết kế & chống xung đột:**
* **Single Source of Truth (`docs/contracts/`):** `schema.sql`, `api-contract.md` (v1.1), `design-tokens.css` (không viết mã màu hex cứng trong UI).
* **Tổ chức module (`src/`):** `auth/` (M2), `company-management/` (M3), `matching-ai/` (M1), `rescue-request/` (M2+M3), `shared/` (`state/`, `strategy/`, `ui/`, `db.ts`, `http.ts`).

---

## 3. Các Design Patterns & Cách xử lý cốt lõi (Dùng cho Slide Thiết kế)

1. **State Pattern (`src/shared/state/`):** Quản lý vòng đời `RescueRequest` (`Pending` → `Accepted` → `InProgress` → `Completed` / `Cancelled` / `Rejected`). Chuyển trạng thái kèm optimistic lock (`WHERE status = expectedStatus`) để chống xung đột khi User hủy cùng lúc Công ty nhận (trả HTTP `409`).
2. **Strategy Pattern (`src/shared/strategy/`):**
   * `IMatchingStrategy`: Xếp hạng công ty theo 3 chiến lược (`nearest`, `rating`, `weighted`).
   * `IEtaEstimator`: Hoán đổi giữa `MapsEtaEstimator` (OSRM, `ceil(10 + phút lái × 1.5)`) và `AverageSpeedEtaEstimator` (đường chim bay khi offline/lỗi).
3. **Subsystem Interface (`src/matching-ai/maps-subsystem.ts`):** `IMapsSubsystem` tách biệt Actor ngoài S2 (OSRM), dễ thay nhà cung cấp bản đồ mà không sửa controller.
4. **Validation & Error Handling thống nhất:** Mọi lỗi API trả cùng cấu trúc `{ error: { code, message, details: { field } } }`, hàm validate dùng chung giữa Backend và Frontend để báo lỗi đúng từng ô nhập.

---

## 4. Các màn hình & Luồng đã chạy thực tế (Dùng cho Slide Demo / Tiến độ)

* **Xác thực & Tài khoản (M2):** `/login` (A-01), `/register` (A-02, chọn vị trí trạm + upload giấy phép), `/account` (A-03).
* **Công ty & Admin (M3):** `/company` (C-01: hồ sơ, dịch vụ, phương tiện), `/admin` (AD-01: duyệt/từ chối hồ sơ công ty kèm bản đồ & xem giấy phép).
* **Luồng cứu hộ End-to-End (M1 + M2 + M3 + M4):**
  * Người gặp sự cố: `/` (S01) → `/requests/new` (S02 nhập sự cố + GPS, S03 chọn công ty theo bán kính/chiến lược) → `/requests/:id` (S04 theo dõi trạng thái + bản đồ + hủy đơn).
  * Công ty cứu hộ: `/company/dispatch` (C-02: nhận đơn + ETA, bắt đầu xử lý, hoàn tất + ghi thanh toán).
* **UI Kit dùng chung (M4):** `/ui-kit` (hiển thị toàn bộ component chuẩn hóa theo `design-tokens.css` và bản đồ `LocationPicker` / `MarkersMap`).

---

## 5. Chỉ số kiểm chứng kỹ thuật hiện tại

* `npm run typecheck` (`tsc --noEmit`): **Pass**
* `npm test` (`node --test`, API & Pattern): **30/30 pass**
* `npx vitest run` (UI & Polling): **14/14 pass** (3 test files)
* `npm run build` (`vite build`): **Pass**

---

## 6. Bản đồ tài liệu chi tiết để trích xuất sơ đồ cho Slide

Agent tạo slide **không cần đọc code**, chỉ cần mở các file sau nếu cần lấy sơ đồ Mermaid (Class, Sequence, State, Screen Transition) hoặc bảng đặc tả:

* **Kiến trúc tổng thể, State Pattern, Strategy Pattern, Entity Class Diagram:** `docs/design/M1-tuan1-kien-truc.md`
* **MapsSubsystem & luồng ghép nối:** `docs/design/M1-tuan2-ghep-noi-maps.md`
* **Sequence & UI Spec (Auth, Tạo/Hủy yêu cầu):** `docs/design/M2-tuan1-xac-thuc.md`, `docs/design/M2-tuan2-yeu-cau-cuu-ho.md`
* **Sequence & UI Spec (Quản lý công ty, Duyệt, Điều phối):** `docs/design/M3-tuan1-cong-ty-admin.md`, `docs/design/M3-tuan2-dieu-phoi.md`
* **Sơ đồ chuyển màn hình, UI Kit & Quy chuẩn giao diện:** `docs/design/M4-tuan1-ui-kit.md`, `docs/design/M4-tuan2-ghep-noi-ui.md`
* **Hợp đồng dữ liệu & API:** `docs/contracts/schema.sql`, `docs/contracts/api-contract.md`, `docs/contracts/design-tokens.css`

