# M1 – Tuần 1: Tech Stack, Design Patterns cốt lõi & Gói Entity

Hệ thống hỗ trợ sự cố xe trên đường · Người phụ trách: M1 · Dùng cho báo cáo mục **3.1, 3.4.1–3.4.3, 4.1**.

Sơ đồ viết bằng Mermaid: GitHub/VS Code hiển thị trực tiếp; để chèn vào báo cáo, dán khối code vào <https://mermaid.live> rồi xuất PNG/SVG.

---

## 1. Tech Stack đã chốt (báo cáo 4.1)

| Tầng | Công nghệ | Lý do chọn |
|---|---|---|
| Ngôn ngữ | **TypeScript** cho cả Frontend và Backend | Một ngôn ngữ cho 4 người làm full-stack theo lát cắt dọc; kiểu dữ liệu chung giữa API và UI |
| Runtime | **Node.js ≥ 22.18** (chạy `.ts` trực tiếp, không cần build backend) | Không phải cấu hình ts-node/babel |
| Backend | **Express 5** – REST JSON theo `docs/contracts/api-contract.md` | Đơn giản, quen thuộc, tự bắt lỗi async |
| CSDL | **SQLite** qua `node:sqlite` có sẵn trong Node; schema ở `docs/contracts/schema.sql` | Không cần cài DB server/Docker; file `data/app.db` tự tạo khi chạy |
| Frontend | **React + Vite + React Router**, **Tailwind CSS v4** đọc `design-tokens.css` | Mobile-first cho A2, desktop cho A3/A4; token màu/chữ thành utility (`bg-primary`) |
| Bản đồ (S2) | **Leaflet + react-leaflet** với bản đồ nền **OpenStreetMap** | Miễn phí, không cần API key; Tuần 2 thêm OSRM/Haversine cho khoảng cách & ETA |
| Xác thực | **JWT** (`jsonwebtoken`) + băm mật khẩu **bcryptjs** | Stateless, đủ cho 3 vai trò |
| Upload | **multer** (ảnh hiện trường, giấy phép) lưu ở `data/uploads` | |
| AI (S1, Tuần 3) | **Python + scikit-learn** (TF-IDF + Logistic Regression/SVM), phục vụ `POST /classify` qua `http.server` thư viện chuẩn (Tuần 3 thay FastAPI – xem M1-tuan3 §1) | Đúng vai trò Actor ngoài S1: phân hệ tách riêng, backend gọi có timeout 5 giây → fallback chọn tay |
| Thời gian thực | Polling 5 giây/lần (`GET /rescue-requests/:id`) | Theo phạm vi đề bài, không cần WebSocket |
| Kiểm thử | `node --test` (có sẵn trong Node) | Không thêm thư viện test |
| Quản lý mã | Git, nhánh `main` (ổn định) ← `dev` (tích hợp) ← `feature/<module>-<tên>` | Họp tối Chủ Nhật kiểm tra tính năng chạy trên `dev` |

### Kiến trúc tổng thể & phân gói (báo cáo 3.1)

Client–Server 3 tầng; mỗi module chứa cả UI (`*.tsx`) lẫn API (`*.api.ts`) của mình (vertical slice), chỉ dùng chung `src/shared` và `docs/contracts`.

```mermaid
flowchart LR
  subgraph Client["Trình duyệt (React + Vite)"]
    UI["Trang của từng module<br/>+ src/shared/ui (M4)"]
  end
  subgraph Server["Node.js + Express (src/server.ts)"]
    direction TB
    M_auth["auth (M2)"]
    M_req["rescue-request (M2+M3)"]
    M_comp["company-management (M3)"]
    M_match["matching-ai (M1)"]
    M_fb["feedback-chat (M2+M4)"]
    Shared["shared: State, Strategy, db, http (M1)"]
  end
  DB[("SQLite<br/>schema.sql")]
  AI["S1 – AI service<br/>(Python, scikit-learn)"]
  MAP["S2 – OpenStreetMap / OSRM"]
  UI -- "REST /api (JSON, JWT)" --> Server
  M_req --> Shared
  M_match --> Shared
  Shared --> DB
  M_match -- "HTTP, timeout 5s" --> AI
  M_match -- "HTTP" --> MAP
  UI -- "tile bản đồ" --> MAP
```

```
kehoach.md        kế hoạch triển khai
docs/contracts/   schema.sql · api-contract.md · design-tokens.css   ← chỉ M1 sửa, báo trước
docs/design/      tài liệu thiết kế từng thành viên
src/server.ts     khởi động API, mount router các module
src/main.tsx      khởi động UI, khai báo route các module
src/shared/       state/ (State Pattern) · strategy/ (Strategy Pattern) · db.ts · http.ts · ui/ (M4)
src/auth/  src/rescue-request/  src/company-management/  src/matching-ai/  src/feedback-chat/
```

---

## 2. State Pattern – vòng đời `RescueRequest` (báo cáo 3.4.2)

Mã nguồn: [`src/shared/state/rescue-request-state.ts`](../../src/shared/state/rescue-request-state.ts), lưu DB: [`rescue-request-store.ts`](../../src/shared/state/rescue-request-store.ts).

**Vấn đề:** cùng một thao tác (hủy, nhận, hoàn tất…) hợp lệ hay không tùy trạng thái đơn. Viết `if (status === ...)` rải rác trong controller của M2 và M3 dễ sai lệch (ví dụ M2 cho hủy đơn đã Accepted).
**Giải pháp:** mỗi trạng thái là một lớp; controller chỉ gọi `ctx.cancel()`, `ctx.quote()`, `ctx.approve()`… Lớp trạng thái hiện tại tự quyết định chuyển sang trạng thái nào, hoặc ném `InvalidTransitionError` (HTTP 409).

> Theo [API 2.2](../contracts/api-contract.md), A3 báo giá giữ Pending và A2 duyệt mới chuyển Accepted. Đơn chờ thanh toán vẫn mở cho tới khi A3 xác nhận đủ tiền.

### 2.1 Biểu đồ trạng thái

```mermaid
stateDiagram-v2
  [*] --> Pending : UC03 tạo đơn
  Pending --> Pending : quote(price, eta) [A3]
  Pending --> Accepted : approve(userId, price) [A2]
  Pending --> Cancelled : decline() [A2]
  Pending --> Rejected : reject(reason) [A3, UC09-3a]
  Pending --> Cancelled : cancel(reason) [A2, UC05]
  Accepted --> Accepted : updateEta(eta)
  Accepted --> InProgress : start() [A3]
  InProgress --> InProgress : updateEta(eta)
  InProgress --> AwaitingPayment : complete() [A3]
  AwaitingPayment --> AwaitingPayment : reportPayment() [A2]
  AwaitingPayment --> Completed : confirmPayment() [A3]
  Completed --> [*]
  Cancelled --> [*]
  Rejected --> [*]
```

### 2.2 Biểu đồ lớp

```mermaid
classDiagram
  direction LR
  class RescueRequestContext {
    +data: RescueLifecycleData
    -state: RescueState
    +status: RescueStatus
    +quote(price, etaMinutes) void
    +approve(userId, price) void
    +decline() void
    +reject(reason: string) void
    +cancel(reason: string) void
    +start() void
    +complete() void
    +updateEta(etaMinutes: number) void
    +reportPayment() void
    +confirmPayment() void
    +canReview() boolean
    ~transitionTo(status: RescueStatus) void
  }
  class RescueState {
    <<interface>>
    +status: RescueStatus
    +quote(ctx, price, etaMinutes)
    +approve(ctx, userId, price)
    +decline(ctx) void
    +reject(ctx, reason) void
    +cancel(ctx, reason) void
    +start(ctx) void
    +complete(ctx) void
    +updateEta(ctx, etaMinutes) void
    +reportPayment(ctx) void
    +confirmPayment(ctx) void
    +canReview() boolean
  }
  class BaseState {
    <<abstract>>
    #deny(action) InvalidTransitionError
  }
  class PendingState {
    +quote(ctx, price, etaMinutes)
    +approve(ctx, userId, price)
    +decline(ctx)
    +reject(ctx, reason)
    +cancel(ctx, reason)
  }
  class AcceptedState {
    +start(ctx)
    +updateEta(ctx, etaMinutes)
  }
  class InProgressState {
    +complete(ctx)
    +updateEta(ctx, etaMinutes)
  }
  class AwaitingPaymentState {
    +reportPayment(ctx)
    +confirmPayment(ctx)
  }
  class CompletedState {
    +canReview() true
  }
  class CancelledState
  class RejectedState
  class InvalidTransitionError {
    +code = "INVALID_STATE_TRANSITION"
    +status: RescueStatus
    +action: RescueAction
  }
  class RescueRequestStore {
    <<module>>
    +loadRescueRequest(db, id) RescueRequestContext
    +saveRescueRequest(db, ctx, expectedStatus) boolean
  }
  RescueRequestContext o--> "1" RescueState : state hiện tại
  RescueState <|.. BaseState
  BaseState <|-- PendingState
  BaseState <|-- AcceptedState
  BaseState <|-- InProgressState
  BaseState <|-- AwaitingPaymentState
  BaseState <|-- CompletedState
  BaseState <|-- CancelledState
  BaseState <|-- RejectedState
  BaseState ..> InvalidTransitionError : throws
  RescueRequestStore ..> RescueRequestContext : tạo / lưu
```

### 2.3 Quyết định thiết kế
- `BaseState` mặc định **chặn mọi thao tác**; lớp con chỉ override thao tác được phép → thêm thao tác mới thì mặc định an toàn.
- 7 lớp State không giữ dữ liệu riêng nên dùng chung một instance mỗi lớp (Flyweight); dữ liệu nằm ở `RescueRequestContext.data`.
- Khi hủy, rút hoặc duyệt cạnh tranh, `saveRescueRequest` kiểm tra `status` và `revision` trong UPDATE. Đổi báo giá từ trống sang có giá vẫn giữ Pending nhưng tăng phiên bản. Yêu cầu dùng phiên bản cũ nhận 409.
- Khi Completed, `canReview()` cho phép đánh giá. `recordPayment` xử lý UC15 bằng giao dịch ghi. A3 xác nhận đủ tiền mới chuyển sang Completed theo [hợp đồng API](../contracts/api-contract.md).

---

## 3. Strategy Pattern – ghép nối công ty & ETA (báo cáo 3.4.3)

Mã nguồn: [`src/shared/strategy/matching-strategy.ts`](../../src/shared/strategy/matching-strategy.ts), [`eta-estimator.ts`](../../src/shared/strategy/eta-estimator.ts).

**Vấn đề:** S03 cho người dùng sắp xếp "Gần nhất / Đánh giá cao nhất", và nhóm muốn thử thêm cách chấm điểm tổng hợp; ETA Tuần 1 tính đường chim bay, Tuần 2 chuyển sang Maps.
**Giải pháp:** hai họ thuật toán hoán đổi được qua interface: `IMatchingStrategy` (xếp hạng) và `IEtaEstimator` (khoảng cách + ETA). API chọn strategy theo query `strategy=nearest|rating|weighted`.

```mermaid
classDiagram
  direction LR
  class CompanyMatcher {
    -strategy: IMatchingStrategy
    +strategyName: MatchingStrategyName
    +setStrategy(s: IMatchingStrategy) void
    +match(candidates) CompanyCandidate[]
  }
  class IMatchingStrategy {
    <<interface>>
    +name: MatchingStrategyName
    +rank(candidates) CompanyCandidate[]
  }
  class NearestDistanceStrategy {
    +rank(candidates)  khoảng cách ↑, giá ↑
  }
  class HighestRatingStrategy {
    +rank(candidates)  rating ↓, số lượt ↓, khoảng cách ↑
  }
  class WeightedScoreStrategy {
    +weights: MatchingWeights
    +score(c, all) number
    +rank(candidates)
  }
  class CompanyCandidate {
    <<value object>>
    +companyId, companyName
    +serviceId, serviceName, price
    +distanceKm, etaMinutes
    +rating, ratingCount
  }
  class IEtaEstimator {
    <<interface>>
    +estimate(from: GeoPoint, to: GeoPoint) Promise~Estimate~
  }
  class AverageSpeedEtaEstimator {
    +speedKmh = 30
    +detourFactor = 1.3
    +dispatchMinutes = 10
    +estimate(from, to)
  }
  class MapsEtaEstimator {
    <<Tuần 2 – MapsSubsystem>>
    +estimate(from, to)
  }
  class MatchingController {
    <<control – matching-ai, Tuần 2>>
  }
  CompanyMatcher o--> "1" IMatchingStrategy
  IMatchingStrategy <|.. NearestDistanceStrategy
  IMatchingStrategy <|.. HighestRatingStrategy
  IMatchingStrategy <|.. WeightedScoreStrategy
  IMatchingStrategy ..> CompanyCandidate
  IEtaEstimator <|.. AverageSpeedEtaEstimator
  IEtaEstimator <|.. MapsEtaEstimator
  MatchingController --> CompanyMatcher
  MatchingController --> IEtaEstimator
```

**Công thức:**
- ETA (Tuần 1) = `ceil(dispatchMinutes + distanceKm / speedKmh × 60)`, với `distanceKm = Haversine × detourFactor`. Tham số là giả định nội đô, sẽ thay bằng thời gian đường đi từ Maps ở Tuần 2.
- Weighted score = `0.5 × ETA_chuẩn_hóa + 0.3 × rating/5 + 0.2 × giá_chuẩn_hóa`; ETA và giá chuẩn hóa min–max trong chính danh sách ứng viên (thấp hơn → gần 1). Công ty chưa có đánh giá được rating = 0.

**Luồng dùng (Tuần 2, M1):** truy vấn công ty `Approved` có gói `isActive` đúng loại dịch vụ → `IEtaEstimator.estimate()` cho từng công ty → lọc theo bán kính → `CompanyMatcher.match()` → trả `CompanyCandidate[]`.

---

## 4. Gói lớp Entity (báo cáo 3.4.1)

Ánh xạ 1–1 với bảng trong `schema.sql` (tên lớp PascalCase ↔ bảng snake_case số nhiều).

```mermaid
classDiagram
  direction TB
  namespace entity {
    class User {
      +id: number
      +email: string
      +phone: string
      +passwordHash: string
      +fullName: string
      +role: USER / COMPANY / ADMIN
      +createdAt: string
    }
    class RescueCompany {
      +id: number
      +name, phone, address: string
      +licenseNumber, licenseFileUrl: string
      +stationLat, stationLng: number
      +serviceRadiusKm: number
      +approvalStatus: Pending / Approved / Rejected
      +rejectReason, approvedAt
      +ratingAvg: number?
      +ratingCount: number
    }
    class RescueService {
      +id: number
      +name, description: string
      +basePrice: number
      +isActive: boolean
    }
    class RescueVehicle {
      +id: number
      +kind, plateNumber: string
      +status: Available / Busy / Maintenance
    }
    class ServiceType {
      +id, code, name
    }
    class VehicleType {
      +id, code, name
    }
    class RescueRequest {
      +id: number
      +lat, lng: number
      +address, description, contactPhone, photoUrl
      +distanceKm: number
      +estimatedPrice: number
      +status: RescueStatus
      +etaMinutes: number?
      +cancelReason, rejectReason
      +createdAt, acceptedAt, startedAt, completedAt, cancelledAt, rejectedAt
    }
    class IncidentClassification {
      +incidentType: string
      +urgency: LOW / MEDIUM / HIGH
      +confidence: number
      +source: AI / MANUAL
    }
    class PaymentRecord {
      +amount: number
      +method: CASH / BANK_TRANSFER / EWALLET
      +note, recordedAt
    }
    class Review {
      +id: number
      +stars: 1..5
      +comment: string
      +isHidden: boolean
    }
    class Message {
      +id: number
      +content: string
      +createdAt, readAt
    }
  }
  User "1" -- "0..1" RescueCompany : sở hữu (role COMPANY)
  RescueCompany "1" *-- "0..*" RescueService : cung cấp
  RescueCompany "1" *-- "0..*" RescueVehicle : sở hữu
  RescueService "0..*" --> "1" ServiceType : thuộc loại
  User "1" -- "0..*" RescueRequest : gửi (role USER)
  RescueCompany "1" -- "0..*" RescueRequest : được giao
  RescueRequest "0..*" --> "1" RescueService : gói đã chọn
  RescueRequest "0..*" --> "1" VehicleType : xe gặp sự cố
  RescueRequest "1" *-- "0..1" IncidentClassification
  RescueRequest "1" *-- "0..1" PaymentRecord
  RescueRequest "1" *-- "0..1" Review
  RescueRequest "1" *-- "0..*" Message
  IncidentClassification "0..*" --> "0..1" ServiceType : dịch vụ đề xuất
  Message "0..*" --> "1" User : người gửi
```

**Ánh xạ hiện hành**. Trong sơ đồ tuần 1, PaymentRecord là mô hình cũ. Từ API 2.2, RescueRequest giữ thêm `quotedPrice`, `quotedAt`, `approvedBy`, `paymentStatus` và `revision`. `acceptedAt` là thời điểm chủ đơn duyệt giá. SQLite kiểm tra các ràng buộc của đơn khi ghi. Xem [khởi tạo SQLite](M3-tuan2-dieu-phoi.md#khởi-tạo-sqlite).

---

## 5. Việc còn mở cho họp Chủ Nhật
1. Nhóm xác nhận stack ở mục 1 (đặc biệt SQLite thay vì PostgreSQL/MySQL).
2. Chốt trọng số mặc định `WeightedScoreStrategy` (0.5 / 0.3 / 0.2) và tham số ETA (30 km/h, hệ số 1.3, 10 phút chuẩn bị).
3. Danh mục `service_types`, `vehicle_types` và 7 nhãn `incidentType` (api-contract §4) – M1 dùng làm nhãn dữ liệu AI Tuần 3.
4. Tạo remote GitHub, mời 3 thành viên, bật bảo vệ nhánh `main`.
