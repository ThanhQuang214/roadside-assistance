# CONTRACT 2/3 – api-contract.md (Single Source of Truth – do M1 quản lý)

**Hệ thống hỗ trợ sự cố xe trên đường** · Phiên bản 2.3 · Theo dõi ETA và vị trí xe mô phỏng.

**2.3** bổ sung mốc tính ETA trong `RescueRequest` và API đọc tuyến lái xe (§3.4). Các thao tác cập nhật đơn của UC09 giữ nguyên.

**2.2** thêm `AwaitingPayment`, bỏ xác nhận nhận dịch vụ và thay đổi thời điểm hoàn tất (§2). Cập nhật cả API, UI và [khởi tạo SQLite theo nghiệp vụ mới](../design/M3-tuan2-dieu-phoi.md#khởi-tạo-sqlite).

**2.1** bổ sung `409 CONFLICT` khi khóa công ty còn đơn mở (§3.6). Luồng S04 → S03 dùng lại API hiện có (§3.3–3.4). Giữ nguyên schema SQLite của 2.0.

**2.0** thay thế nhận đơn trực tiếp và nhập lại khoản tiền. Cập nhật API và giao diện cùng nhau. Xem quy tắc tại §2 và [khởi tạo SQLite](../design/M3-tuan2-dieu-phoi.md#khởi-tạo-sqlite).

Lịch sử phiên bản trước

**1.1:** chỉ làm rõ, không đổi tên trường/endpoint – bán kính ghép nối và nguồn ETA (§3.3), `/ai/classify` tạm trả 503 tới Tuần 3, ràng buộc `photoUrl` (§3.4), thông báo 409 tiếng Việt và 409 khi ghi thanh toán ngoài Completed (§2).
**1.2:** `/ai/classify` gọi S1 thật (§3.3); chốt response `GET /admin/stats`, **thêm** `GET /admin/reviews` cho màn kiểm duyệt (§3.6); `Review` có thêm `company`, điểm trung bình chỉ tính đánh giá đang hiển thị, quy tắc gửi tin nhắn (§3.7); giới hạn `comment`, `content` (§1.4).
**1.3:** **thêm** cột `users.is_locked`, `GET /admin/users`, `PATCH /admin/users/:id` để Admin khóa/mở tài khoản (§3.6); mã lỗi `ACCOUNT_LOCKED` (§1.3).
Muốn đổi tên trường / thêm endpoint ngoài module của mình: báo nhóm trước, M1 cập nhật file này rồi mới code.

Bảng dữ liệu tương ứng: [schema.sql](schema.sql). Danh mục UC01–UC15.

---

## 1. Quy ước chung

### 1.1 Định dạng
- Base URL: `/api` (Vite dev proxy `/api` → `http://localhost:3000`).
- Request/response: JSON, UTF-8, trường **camelCase** (DB snake_case: `eta_minutes` ↔ `etaMinutes`).
- Thời gian: chuỗi ISO-8601 UTC. Tiền: số nguyên VND. Tọa độ: `lat`, `lng` (số thực).
- Danh sách trả về dạng `{ "items": [...] }` (MVP chưa phân trang).

### 1.2 Xác thực & phân quyền (M2 cài đặt)
- Header `Authorization: Bearer <JWT>`; payload JWT: `{ "sub": <userId>, "role": "USER" | "COMPANY" | "ADMIN" }`.
- Vai trò ↔ Actor: `USER` = A2 Người gặp sự cố, `COMPANY` = A3 Công ty cứu hộ, `ADMIN` = A4 Quản trị viên.
- Cột **Quyền** ở các bảng dưới: `public` = không cần token.
- Truy cập dữ liệu không thuộc mình (đơn của người khác, đơn giao cho công ty khác) → `404 NOT_FOUND` (không lộ sự tồn tại).
- Tài khoản `COMPANY` chưa `Approved` chỉ được dùng `GET /companies/me`; các API khác của công ty → `403 COMPANY_NOT_APPROVED`.

### 1.3 Lỗi
Mọi lỗi trả cùng một dạng (đã cài trong `src/shared/http.ts`, module chỉ cần `throw new HttpError(...)`):

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Mô tả sự cố phải có từ 10 đến 500 ký tự.", "details": { "field": "description" } } }
```

| HTTP | code | Khi nào |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Thiếu/sai trường; `details.field` = tên trường lỗi để UI báo đúng chỗ |
| 401 | `UNAUTHENTICATED` | Thiếu/sai/hết hạn token; sai email/mật khẩu |
| 401 | `ACCOUNT_LOCKED` | Token của tài khoản đã bị Admin khóa (client xóa token, về đăng nhập) |
| 403 | `FORBIDDEN` / `COMPANY_NOT_APPROVED` | Sai vai trò; công ty chưa được duyệt |
| 403 | `ACCOUNT_LOCKED` | Đăng nhập đúng mật khẩu nhưng tài khoản đang bị khóa |
| 404 | `NOT_FOUND` | Không tồn tại hoặc không thuộc quyền |
| 409 | `INVALID_STATE_TRANSITION` | Thao tác sai vòng đời đơn (State Pattern ném `InvalidTransitionError`, kể cả xung đột đồng thời UC05-4.1 / UC09-4.1) |
| 409 | `CONFLICT` | Trùng dữ liệu (email, biển số), xóa gói dịch vụ đã có đơn (UC08-5.2), đơn đã đánh giá, khóa công ty còn đơn mở (UC13) |
| 503 | `AI_UNAVAILABLE` | S1 lỗi/quá 5 giây → UI chuyển sang tự chọn dịch vụ (UC03-4.1) |
| 500 | `INTERNAL_ERROR` | Lỗi khác |

### 1.4 Validation dùng chung (khớp UI Guidelines mục 3.2.1-d)
| Trường | Quy tắc |
|---|---|
| `lat`, `lng` | Bắt buộc; `lat` ∈ [8, 24], `lng` ∈ [102, 110] (lãnh thổ VN) |
| `description` | 10–500 ký tự sau khi trim |
| `phone`, `contactPhone` | `^0\d{9}$` |
| `etaMinutes` | Số nguyên 1–600 |
| `price` (báo hoặc duyệt) | Số nguyên VND không âm trong phạm vi số nguyên an toàn JavaScript. Tổng giá gồm phụ phí đã thông báo. |
| `reason` (hủy/từ chối/rút) | Bắt buộc, 1–255 ký tự |
| `stars` | Số nguyên 1–5 (kiểu number) |
| `comment` (đánh giá) | Không bắt buộc, tối đa 500 ký tự sau khi trim |
| `content` (tin nhắn) | 1–1000 ký tự sau khi trim |
| Ảnh/giấy phép upload | JPG/PNG/WebP (giấy phép thêm PDF), ≤ 5 MB |

---

## 2. Vòng đời đơn cứu hộ (State Pattern – `src/shared/state/`)

Trạng thái: `Pending` → `Accepted` → `InProgress` → `AwaitingPayment` → `Completed`; nhánh kết thúc `Cancelled`, `Rejected`.

| Trạng thái hiện tại | Thao tác | Trạng thái mới | Ai làm | Endpoint |
|---|---|---|---|---|
| Pending chưa báo giá | `quote(price, etaMinutes)` | Pending chờ duyệt | COMPANY | `POST /rescue-requests/:id/quote` |
| Pending chờ duyệt | `approve(userId, price)` | Accepted | USER | `POST /rescue-requests/:id/approve-quote` |
| Pending chờ duyệt | `decline()` | Cancelled | USER | `POST /rescue-requests/:id/decline-quote` |
| Pending | `reject(reason)` | Rejected | COMPANY | `POST /rescue-requests/:id/reject` |
| Pending | `cancel(reason)` | Cancelled | USER | `POST /rescue-requests/:id/cancel` |
| Accepted | `start()` | InProgress | COMPANY | `POST /rescue-requests/:id/start` |
| Accepted, InProgress | `updateEta(etaMinutes)` | (giữ nguyên) | COMPANY | `PATCH /rescue-requests/:id/eta` |
| InProgress | `complete()` · Đã xử lý xong | AwaitingPayment / Unconfirmed | COMPANY | `POST /rescue-requests/:id/complete` |
| AwaitingPayment / Unconfirmed | `reportPayment()` · Đã trả tiền | AwaitingPayment / Reported | USER | `PUT /rescue-requests/:id/payment` |
| AwaitingPayment / Unconfirmed hoặc Reported | `confirmPayment()` · Đã nhận đủ tiền | Completed / Paid | COMPANY | `PUT /rescue-requests/:id/payment` |
| Completed | `canReview()` = true | – | USER | `POST /rescue-requests/:id/review` |

Mỗi đơn chỉ được báo giá một lần. Khi công ty gửi báo giá, `quotedAt` ghi thời điểm phản hồi. Công ty từ chối trước hoặc rút sau khi báo giá đều dùng `reject` kèm lý do. Không tự hết hạn. Chủ đơn có thể hủy khi Pending hoặc chọn từ chối báo giá để lưu lý do “Không đồng ý giá”.

Khách gửi lại đúng tổng giá đang xem, kể cả khi bằng giá niêm yết. API so khớp với `quotedPrice` của đơn, ghi `approvedBy` từ phiên và `acceptedAt` khi duyệt. `start` kiểm tra lại chủ đơn đã duyệt. `estimatedPrice` là giá gói lúc tạo đơn. Giá gói về sau không ảnh hưởng báo giá. Khi đơn kết thúc, báo giá không thể được duyệt lại.

Sai trạng thái, giá không khớp hoặc tranh chấp ghi trả `409 INVALID_STATE_TRANSITION` kèm `details = { status, action }`. `saveRescueRequest` đối chiếu trạng thái và `revision` trong cùng UPDATE. Khi duyệt, hủy và rút đồng thời chỉ một thao tác thành công. Client đọc lại đơn sau xung đột hoặc lỗi mạng.

### 2.1 UC15 · Xác nhận tiền và hoàn tất đơn

| Trước | A2 báo đã trả | A3 nhận đủ tiền |
|---|---|---|
| Unconfirmed · Chưa có xác nhận | Reported | Paid |
| Reported · Chờ công ty xác nhận | Reported | Paid |
| Paid · Đã thanh toán | Paid | Paid |

Trước AwaitingPayment, `paymentStatus` là null và PUT thanh toán trả 409. “Đã xử lý xong” giữ giá đã duyệt, mở UC15 ở Unconfirmed và để `completedAt` trống. Khách báo đã trả chỉ chuyển sang Reported. Chọn “Chưa” hoặc im lặng giữ nguyên đơn. Hai bên tự giao nhận tiền ngoài ứng dụng.

Chỉ công ty được giao xác nhận đủ tiền. Một UPDATE ghi Paid, Completed và `completedAt`. SQLite lấy quyền ghi trước khi đọc trạng thái. PUT lặp trả 200 với kết quả hiện có, không tăng revision hay thay giờ hoàn tất. Không lưu nguồn hay lịch sử xác nhận. UC06 tùy chọn sau Completed, độc lập với vòng đời đơn.

---

## 3. Endpoints

### 3.1 Danh mục – M1 (đã cài trong `src/server.ts`)
| Method | Path | Quyền | Response 200 |
|---|---|---|---|
| GET | `/catalog/service-types` | public | `{ items: [{ id, code, name }] }` – `TOWING, TIRE, BATTERY, FUEL, ON_SITE_REPAIR, LOCKOUT` |
| GET | `/catalog/vehicle-types` | public | `{ items: [{ id, code, name }] }` – `MOTORBIKE, CAR, TRUCK` |
| GET | `/health` | public | `{ ok: true }` |

### 3.2 Xác thực – M2 (`src/auth`) · UC01, UC02
| Method | Path | Quyền | Body | Response |
|---|---|---|---|---|
| POST | `/auth/register` | public | `{ role: "USER"\|"COMPANY", email, password (≥8), fullName, phone, company? }` – `company` bắt buộc khi role COMPANY: `{ name, phone, address, licenseNumber, licenseFileUrl, stationLat, stationLng, serviceRadiusKm }` | `201 { user: User }` (công ty tạo với `approvalStatus: "Pending"`) |
| POST | `/auth/login` | public | `{ email, password }` | `200 { token, user: User }`; tài khoản bị khóa → `403 ACCOUNT_LOCKED` |
| GET | `/auth/me` | đăng nhập | – | `200 { user: User, company?: Company }` |
| POST | `/uploads` | public (đăng ký cần upload giấy phép) | `multipart/form-data`, field `file` | `201 { url }` |

`User = { id, email, phone, fullName, role, createdAt }` (không bao giờ trả `passwordHash`).

### 3.3 Ghép nối & AI – M1 (`src/matching-ai`) · UC03 bước 4–5
| Method | Path | Quyền | Input | Response 200 |
|---|---|---|---|---|
| POST | `/ai/classify` | USER | `{ description }` (10–500 ký tự, sai → 400 `field: description`) | `{ incidentType, urgency, suggestedServiceTypeCode, confidence, source: "AI" }` – `confidence` ∈ [0, 1] = xác suất của nhãn chọn; S1 lỗi / quá 5 giây / trả nhãn ngoài danh sách → `503 AI_UNAVAILABLE`, UI chạy nhánh tự chọn dịch vụ (xem [M1-tuan3](../design/M1-tuan3-ai-phan-loai.md)) |
| GET | `/location/address` | USER | query `lat, lng` hợp lệ tại Việt Nam | `{ address: string }` là địa chỉ gần đúng (tối đa 255 ký tự); không tra cứu được → `503 GEOCODING_UNAVAILABLE`, người dùng nhập thủ công |
| GET | `/matching/companies` | USER | query `lat, lng, serviceTypeCode, radiusKm=20, strategy=nearest\|rating\|weighted` | `{ radiusKm, strategy, items: CompanyCandidate[] }` – rỗng thì UI gợi ý `radiusKm + 10` |

`incidentType` ∈ `FLAT_TIRE, DEAD_BATTERY, OUT_OF_FUEL, ENGINE_FAILURE, ACCIDENT, LOCKOUT, OTHER` · `urgency` ∈ `LOW, MEDIUM, HIGH`.

`CompanyCandidate = { companyId, companyName, serviceId, serviceName, price, distanceKm, etaMinutes, rating (null nếu chưa có), ratingCount }` – chỉ gồm công ty `Approved` có tài khoản đang hoạt động và gói `isActive`. Trạm cách điểm sự cố theo đường chim bay không quá `min(serviceRadiusKm của công ty, radiusKm của truy vấn)`. `radiusKm` ∈ (0, 200]. Từ Tuần 2 `distanceKm` = quãng đường lái xe và `etaMinutes = ceil(10 + phút lái × 1.5)` lấy từ MapsSubsystem (OSRM). Maps lỗi/quá 3 giây → ước tính đường chim bay như Tuần 1 (xem [M1-tuan2](../design/M1-tuan2-ghep-noi-maps.md)).

### 3.4 Yêu cầu cứu hộ – M2 phía USER, M3 phía COMPANY (`src/rescue-request`) · UC03, UC04, UC05, UC09, UC15
| Method | Path | Quyền | Body | Response |
|---|---|---|---|---|
| POST | `/rescue-requests` | USER | `{ companyId, serviceId, vehicleTypeCode, lat, lng, address?, description, contactPhone, photoUrl?, classification: { incidentType, urgency, confidence?, source: "AI"\|"MANUAL" } }` | `201 { request: RescueRequest }` – server tự tính lại `distanceKm`, `estimatedPrice`. Công ty phải `Approved`, tài khoản đang hoạt động, gói thuộc công ty và `isActive`. `photoUrl` phải là URL do `POST /uploads` trả về (`/api/uploads/…jpg\|png\|webp`) |
| GET | `/rescue-requests` | USER (đơn của mình) / COMPANY (đơn giao cho mình) | query `status?` | `{ items: RescueRequest[] }` mới nhất trước |
| GET | `/rescue-requests/:id` | chủ đơn / công ty được giao | – | `{ request: RescueRequest }` – client polling 5 giây/lần |
| GET | `/rescue-requests/:id/route` | chủ đơn / công ty được giao | – | `200 { points: Array<{ lat: number, lng: number }> \| null }` – các điểm theo thứ tự từ trạm đến sự cố |
| POST | `/rescue-requests/:id/cancel` | USER | `{ reason }` | `200 { request }` |
| POST | `/rescue-requests/:id/quote` | COMPANY | `{ price, etaMinutes }` | `200 { request }` |
| POST | `/rescue-requests/:id/approve-quote` | USER | `{ price }` | `200 { request }` |
| POST | `/rescue-requests/:id/decline-quote` | USER | – | `200 { request }` |
| POST | `/rescue-requests/:id/reject` | COMPANY | `{ reason }` | `200 { request }` |
| POST | `/rescue-requests/:id/start` | COMPANY | – | `200 { request }` |
| PATCH | `/rescue-requests/:id/eta` | COMPANY | `{ etaMinutes }` | `200 { request }` |
| POST | `/rescue-requests/:id/complete` | COMPANY | – | `200 { request }` |
| PUT | `/rescue-requests/:id/payment` | USER hoặc COMPANY | – | `200 { request }` |

**ETA và hành trình mô phỏng.** Khi Accepted, `etaMinutes` là thời gian từ khi đội cứu hộ lên đường. Chỉ InProgress mới tính tiến độ. Ban đầu dùng `startedAt` với tiến độ 0. Khi công ty PATCH ETA trên đường, máy chủ tính phần đường đã đi tại thời điểm ghi theo ETA cũ, lưu `etaProgress` (0–1), `etaUpdatedAt` (UTC) và số phút còn lại mới trong cùng lần ghi có kiểm tra revision. Không đổi `startedAt`. Hai trường mới do máy chủ quản lý, phía gửi chỉ nhập `etaMinutes`.

S01, S04 và C-02 tính thời gian còn lại theo mốc mới nhất cộng số phút đã nhập. S04 và C-02 tính vị trí xe theo tỉ lệ chiều dài tuyến đã đi. Khi hết ETA, xe dừng ở đích. Mô phỏng không ghi GPS, không tự đổi trạng thái đơn hay xác nhận hoàn tất. Sang AwaitingPayment thì ngừng hiển thị ETA và xe.

**Tuyến đường.** Khi mở bản đồ của đơn `InProgress`, S04 và C-02 gọi `GET /rescue-requests/:id/route` riêng một lần. Máy chủ lấy tọa độ từ đơn và trạm của công ty được giao. Đơn của người khác trả 404 như API chi tiết. Đơn ngoài `InProgress`, hai ghim trùng nhau, chế độ offline hoặc không lấy được tuyến đều trả `{ points: null }`. Khi đang di chuyển mà thiếu tuyến, giao diện nối thẳng hai ghim. Tải lại chi tiết đơn định kỳ và đổi ETA không yêu cầu tải lại tuyến.

**Tìm đơn vị khác từ S04.** Client đọc lại đơn qua `GET /rescue-requests/:id` (khách khác nhận 404). Chỉ dùng thông tin sự cố từ đơn của chính khách đã `Cancelled` hoặc `Rejected`. S03 gọi lại `GET /matching/companies`. Sau khi chọn gói và bấm gửi, khách tạo một đơn `Pending` bằng POST như bình thường. Đơn cũ giữ nguyên. Đơn mới cần báo giá, ETA và duyệt giá riêng.

Đường `POST …/accept` cũ trả 404. Các thao tác đánh dấu “–” nhận body rỗng hoặc `{}`. Gửi kèm khoản tiền, phương thức, ghi chú hoặc trường khác qua `complete` hay `payment` trả 400. Hai màn hình tiếp tục lấy dữ liệu mỗi 5 giây khi chờ thanh toán. Bỏ qua phản hồi có `revision` thấp hơn.

```ts
RescueRequest = {
  id, status, createdAt, updatedAt,
  acceptedAt, startedAt, completedAt, cancelledAt, rejectedAt,   // null nếu chưa tới
  lat, lng, address, description, contactPhone, photoUrl,
  vehicleType: { code, name },
  service: { id, name, serviceTypeCode },
  company: { id, name, phone, stationLat, stationLng },
  user: { id, fullName },                       // COMPANY thấy thêm contactPhone ở trên
  distanceKm, estimatedPrice, etaMinutes, etaUpdatedAt, etaProgress, cancelReason, rejectReason,
  classification: { incidentType, urgency, confidence, source } | null,
  quotedPrice: number | null, quotedAt: string | null, approvedBy: number | null,
  paymentStatus: "Unconfirmed" | "Reported" | "Paid" | null,
  revision: number,
  reviewed: boolean
}
```

### 3.5 Quản lý công ty – M3 (`src/company-management`) · UC08
| Method | Path | Quyền | Body / Response |
|---|---|---|---|
| GET | `/companies/me` | COMPANY | `{ company: Company }` |
| PUT | `/companies/me` | COMPANY | `{ name, phone, address, stationLat, stationLng, serviceRadiusKm }` → `{ company }` |
| GET | `/companies/me/services` | COMPANY | `{ items: Service[] }` |
| POST | `/companies/me/services` | COMPANY | `{ serviceTypeCode, name, description?, basePrice }` → `201 { service }` |
| PUT | `/companies/me/services/:id` | COMPANY | `{ name, description?, basePrice, isActive }` → `{ service }` |
| DELETE | `/companies/me/services/:id` | COMPANY | `204`; đã có đơn → `409 CONFLICT` (gợi ý đặt `isActive: false`) |
| GET | `/companies/me/vehicles` | COMPANY | `{ items: Vehicle[] }` |
| POST | `/companies/me/vehicles` | COMPANY | `{ kind, plateNumber, status? }` → `201 { vehicle }` |
| PUT | `/companies/me/vehicles/:id` | COMPANY | `{ kind, plateNumber, status }` → `{ vehicle }` |

```ts
Company = { id, name, phone, address, licenseNumber, licenseFileUrl, stationLat, stationLng, serviceRadiusKm,
            approvalStatus: "Pending" | "Approved" | "Rejected", rejectReason, approvedAt, ratingAvg, ratingCount, createdAt }
Service = { id, serviceTypeCode, name, description, basePrice, isActive }
Vehicle = { id, kind, plateNumber, status: "Available" | "Busy" | "Maintenance" }
```

### 3.6 Quản trị – M3 (`src/company-management`) · UC10 (Tuần 1), UC11–UC12 (Tuần 3)
| Method | Path | Quyền | Body / Response |
|---|---|---|---|
| GET | `/admin/companies` | ADMIN | query `approvalStatus?`, `q?` (tên/mã) → `{ items: Company[] }` |
| GET | `/admin/companies/:id` | ADMIN | `{ company }` |
| POST | `/admin/companies/:id/approve` | ADMIN | → `{ company }`; không còn `Pending` → `409 CONFLICT` |
| POST | `/admin/companies/:id/reject` | ADMIN | `{ reason }` → `{ company }`; không còn `Pending` → `409 CONFLICT` |
| GET | `/admin/stats` | ADMIN | `Stats` (bên dưới) – UC12 |
| GET | `/admin/reviews` | ADMIN | query `isHidden?=true\|false` → `{ items: Review[] }` mới nhất trước, gồm cả đánh giá ẩn – UC11 *(thêm ở 1.2)* |
| PATCH | `/admin/reviews/:id` | ADMIN | `{ isHidden: boolean }` → `{ review }`; tính lại `ratingAvg/ratingCount` của công ty trong cùng transaction – UC11 |
| GET | `/admin/users` | ADMIN | query `role?=USER\|COMPANY\|ADMIN`, `q?` (họ tên, email, SĐT) → `{ items: Account[] }` mới nhất trước *(thêm ở 1.3)* |
| PATCH | `/admin/users/:id` | ADMIN | `{ isLocked: boolean }` → `{ user: Account }`. Tài khoản ADMIN → `403 FORBIDDEN`. Không tồn tại → 404. Khóa COMPANY còn đơn mở → `409 CONFLICT` (UC13). |
| DELETE | `/admin/reviews/:id` | ADMIN | `204`, xóa vĩnh viễn nội dung đánh giá rồi tính lại điểm công ty; lưu dấu đơn đã được đánh giá để không đánh giá lại; không tồn tại → 404 – UC11 |

```ts
Account = { id, email, phone, fullName, role, isLocked: boolean, createdAt, companyName: string | null }
Stats = {
  requests: { total, byStatus: Record<RescueStatus, number>,       // đủ 7 trạng thái, thiếu = 0
              completionRate: number | null },                   // Completed / (Completed + Cancelled + Rejected); null khi chưa có đơn kết thúc
  serviceTypes: [{ code, name, count }],                         // số đơn theo loại dịch vụ, đủ 6 loại, nhiều nhất trước
  incidentTypes: [{ incidentType, count }],                      // số đơn theo nhãn sự cố (AI hoặc tự chọn)
  companies: { Pending, Approved, Rejected },                    // số hồ sơ công ty theo trạng thái duyệt
  reviews: { total, hidden, averageStars: number | null }        // averageStars chỉ tính đánh giá đang hiển thị
}
```

**UC13.** Khi `isLocked = true` với COMPANY, máy chủ kiểm tra ngay trong lệnh ghi. Chỉ cần một đơn `Pending` (chưa báo giá hoặc chờ duyệt giá), `Accepted`, `InProgress` hay `AwaitingPayment` của công ty là đủ để từ chối khóa. Tài khoản và các đơn giữ nguyên. Nếu khóa thành công trước, UC03 kiểm tra lại sau khi chờ bản đồ và trả `400 VALIDATION_ERROR` tại `serviceId`. Mở khóa không phụ thuộc đơn và không thay đổi trạng thái duyệt hồ sơ hay gói dịch vụ.

`Cancelled`, `Rejected` và `Completed` đều đã kết thúc. UC12 tính đơn chờ tiền vào số đơn mở. Cả hai bước chờ đều cho phép nhắn tin theo UC07 và chặn khóa công ty theo UC13. Không hủy, đổi ETA hay đánh giá khi đang chờ tiền.

### 3.7 Đánh giá & tin nhắn – M2 / M4 (`src/feedback-chat`) · UC06, UC07 (Tuần 3)
| Method | Path | Quyền | Body / Response |
|---|---|---|---|
| POST | `/rescue-requests/:id/review` | USER (chủ đơn) | `{ stars, comment? }` → `201 { review }`; đơn chưa Completed → `409 INVALID_STATE_TRANSITION` (State Pattern `canReview`); đã đánh giá → `409 CONFLICT`; cập nhật `ratingAvg`, `ratingCount` của công ty trong cùng transaction |
| GET | `/companies/:id/reviews` | đăng nhập | `{ items: Review[] }` mới nhất trước (ẩn `isHidden`, trừ ADMIN); công ty không tồn tại → 404 |
| GET | `/rescue-requests/:id/messages` | chủ đơn / công ty được giao | query `afterId?` (số nguyên ≥ 0, polling 3 giây) → `{ items: Message[], lastReadOutgoingId: number \| null }`. `items` có `id > afterId`, tăng dần. Đồng thời gán `readAt` cho tin của bên kia. `lastReadOutgoingId` là ID lớn nhất trong các tin của người đang gọi đã được bên kia đọc trong đơn này, kể cả khi `items` rỗng. |
| POST | `/rescue-requests/:id/messages` | chủ đơn / công ty được giao | `{ content }` → `201 { message }`; đơn đã kết thúc (Completed/Cancelled/Rejected) → `409 CONFLICT` (vẫn xem lại được) |

```ts
Review  = { id, requestId, stars, comment, isHidden, createdAt, user: { id, fullName }, company: { id, name } }
Message = { id, requestId, senderUserId, content, createdAt, readAt }
```

`ratingAvg` = trung bình `stars` của các đánh giá **đang hiển thị** (`null` khi không còn đánh giá nào), `ratingCount` = số đánh giá đang hiển thị – tính lại toàn bộ sau mỗi lần thêm / ẩn / hiện / xóa đánh giá.

---

## 4. Ánh xạ nhãn AI → loại dịch vụ đề xuất (UC03 bước 4)

| incidentType | suggestedServiceTypeCode |
|---|---|
| FLAT_TIRE | TIRE |
| DEAD_BATTERY | BATTERY |
| OUT_OF_FUEL | FUEL |
| ENGINE_FAILURE | ON_SITE_REPAIR |
| ACCIDENT | TOWING |
| LOCKOUT | LOCKOUT |
| OTHER | `null` (người dùng tự chọn) |
