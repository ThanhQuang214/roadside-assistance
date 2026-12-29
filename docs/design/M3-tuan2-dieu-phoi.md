# M3 – Tuần 2: Luồng phía Công ty cứu hộ (Tiếp nhận & điều phối)

Hệ thống hỗ trợ sự cố xe trên đường · Người phụ trách: M3 · Use Case: **UC09 Tiếp nhận và điều phối cứu hộ**, **UC15 Xác nhận thanh toán cứu hộ**.
Hợp đồng: [api-contract.md §2, §3.4](../contracts/api-contract.md) · Bảng `rescue_requests` trong [schema.sql](../contracts/schema.sql).
Quy tắc hiện hành nằm ở mục 1 và [hợp đồng API 2.3](../contracts/api-contract.md). Hai sơ đồ Mermaid tại mục 2–3 dưới đây lưu thiết kế tuần 2 để đối chiếu với mốc `b271abe`.

---

## 1. Mã nguồn

| File | Lớp thiết kế | Nội dung |
|---|---|---|
| [`src/rescue-request/rescue-dispatch.api.ts`](../../src/rescue-request/rescue-dispatch.api.ts) | `RescueDispatchController` | `POST …/:id/quote`, `…/approve-quote`, `…/decline-quote`, `…/reject`, `…/start`, `PATCH …/:id/eta`, `POST …/:id/complete`, `PUT …/:id/payment` |
| [`src/rescue-request/rescue-store.ts`](../../src/rescue-request/rescue-store.ts) | `RescueRequestStore` (chung với M2) | `findRequest`, `listRequests` (COMPANY chỉ thấy đơn giao cho mình), `transition()`, `recordPayment()` |
| [`src/rescue-request/rescue-validation.ts`](../../src/rescue-request/rescue-validation.ts) | `RescueRequestValidator` | `validateEta` (1–600), `validateReason`, `validatePrice` |
| [`src/rescue-request/DispatchPage.tsx`](../../src/rescue-request/DispatchPage.tsx) | `RescueDispatchView` | Màn hình C-02, route `/company/dispatch` |
| [`src/rescue-request/rescue.test.ts`](../../src/rescue-request/rescue.test.ts) | Test | Báo giá, duyệt, hủy, rút, xử lý, xác nhận thanh toán và hoàn tất, tranh chấp ghi và phân quyền |

Danh sách/chi tiết đơn dùng chung `GET /rescue-requests` và `GET /rescue-requests/:id` (trong `rescue-request.api.ts`) với middleware `requireRequestViewer` = USER hoặc COMPANY **đã duyệt**. Các đường dành riêng cho A3 dùng `requireApprovedCompany`. Cả hai bên dùng `requireRequestViewer` khi xác nhận thanh toán.

### Quy trình hiện hành

1. C-02 gửi tổng giá đã bao gồm phụ phí và ETA. S04 hiển thị báo giá trong Pending, giữ quyền hủy. Không có thời hạn tự động. Từ chối giá là Cancelled với lý do “Không đồng ý giá”. A3 từ chối hoặc rút có lý do là Rejected. Sau đó A2 có thể tìm đơn vị khác.
2. Chỉ một báo giá trên mỗi mã đơn. A2 gửi đúng giá đang xem. Máy chủ so khớp và lưu người duyệt cùng thời điểm chuyển Accepted. Khi ghi, kiểm tra cả trạng thái và phiên bản dòng. Bản ghi cạnh tranh đến sau nhận 409. Khi bắt đầu, kiểm tra lại bằng chứng duyệt. ETA được chỉnh ở Accepted và InProgress.
3. “Đã xử lý xong” gọi `POST …/complete` từ InProgress sang AwaitingPayment với Unconfirmed. [PaymentPanel](../../src/rescue-request/PaymentPanel.tsx) ở C-02 và S04 chỉ hiển thị giá đã duyệt. A2 báo trả thì hiện Reported và đơn vẫn mở. A3 xác nhận nhận đủ ở một trong hai bước chờ thì một lần ghi chuyển Paid, Completed và đặt thời điểm hoàn tất. Không tự kết thúc theo thời gian.
4. UC15 đọc và ghi trong cùng một giao dịch SQLite. PUT lặp trả kết quả hiện hành. Hai trang bỏ qua kết quả cũ theo revision và tải lại khi mất phản hồi. UC06 chỉ mở sau Completed và hoàn toàn tùy chọn.

### ETA trên đường

[C-02 và S04](../../src/rescue-request/RescueTrackingMap.tsx) dùng chung bản đồ và đồng hồ ETA. Trước khi lên đường, ETA là số phút dự kiến tính từ lúc chọn “Bắt đầu xử lý”. Sau đó ô nhập của công ty là số phút **còn lại**. [Hàm tính tiến độ](../../src/shared/rescue-eta.ts) dùng chung ở máy chủ và giao diện. Ví dụ, đi được 2 phút trong hành trình 5 phút rồi cập nhật ETA thành 10 phút thì xe tiếp tục từ 40% và cần 10 phút cho 60% còn lại. Mốc nằm trong đơn nên có thể mở lại ở máy khác. Khi xe đã đến đích, cập nhật ETA không đưa xe quay lại trạm.

[Tuyến mô phỏng](../../src/rescue-request/tracking-route.ts) lấy từ [OSRM Route API](M1-tuan2-ghep-noi-maps.md#22-đặc-tả-interface) qua `GET /rescue-requests/:id/route`. Hai đầu tuyến được nối tới ghim trạm và sự cố nếu lệch đường. Giao diện cộng dồn chiều dài các đoạn một lần, sau đó mỗi giây tìm đoạn chứa xe và nội suy ngay trên đoạn đó. Mốc 40% tương ứng 40% chiều dài tuyến, kể cả khi các khúc rẽ phân bố không đều. Nét xanh lá liền và nét xanh dương đứt gặp nhau ở ghim xe. Nếu không có tuyến, xe chạy thẳng giữa hai ghim theo cùng đồng hồ ETA.

### Khởi tạo SQLite

Backend tự áp dụng [migration](sqlite-migrations.md) cho các mốc ETA theo [schema 2.3](../contracts/schema.sql). Tuyến đường chỉ lưu tạm trong bộ nhớ. Dùng `npm run seed:demo` một lần trên SQLite mới nếu cần tài khoản mẫu. S01 có đơn chờ thanh toán ở cả hai tình huống. Dùng `user@roadside.test` để thử báo trả, `customer@roadside.test` để xem đơn đã báo trả và `company1@roadside.test` để xác nhận nhận đủ. Đơn đã hoàn tất luôn có Paid và thời điểm hoàn tất.

---

## 2. Lịch sử tuần 2 · Biểu đồ trình tự – UC09 (gồm 3a, 4.1, 4.2, 5a, 5.1, 6a, 7.1)

```mermaid
sequenceDiagram
  autonumber
  actor A3 as Công ty cứu hộ (A3)
  participant V as RescueDispatchView (C-02)
  participant DC as RescueDispatchController
  participant S as RescueRequestStore
  participant CTX as RescueRequestContext
  participant DB as SQLite

  loop mỗi 5 giây
    V->>DC: GET /rescue-requests?status (+ GET /:id nếu đang mở)
    DC-->>V: { items } – đơn Pending mới → toast "Có N yêu cầu cứu hộ mới"
  end
  A3->>V: Chọn đơn Pending → xem chi tiết (vị trí, loại xe, mô tả, ảnh, dịch vụ, SĐT khách)
  A3->>V: Nhập ETA → "Nhận đơn"
  V->>V: validateEta (4.2: trống / ≤ 0 → lỗi dưới ô ETA)
  V->>DC: POST /:id/accept { etaMinutes }
  DC->>S: transition(id, 'accept')
  S->>CTX: accept(eta)
  alt 4.1 khách vừa hủy (Cancelled)
    CTX-->>DC: InvalidTransitionError
    DC-->>V: 409 "Không thể nhận đơn vì đơn đang ở trạng thái Đã hủy"
    V->>DC: tải lại chi tiết
  else Pending
    S->>DB: UPDATE … WHERE status = 'Pending'
    DC-->>V: { request: Accepted, etaMinutes }
  end
  opt 3a. Từ chối
    A3->>V: "Từ chối đơn" → ConfirmDialog (lý do nhanh / tự nhập)
    V->>DC: POST /:id/reject { reason } → Rejected
  end
  A3->>V: "Bắt đầu xử lý"
  V->>DC: POST /:id/start → InProgress
  opt 5a. Cập nhật ETA (Accepted / InProgress)
    V->>DC: PATCH /:id/eta { etaMinutes }
  end
  A3->>V: "Hoàn tất cứu hộ" → hộp thoại thanh toán (số tiền mặc định = giá niêm yết)
  alt Hoàn tất & lưu thanh toán
    V->>DC: POST /:id/complete { payment }
    DC->>DC: validatePayment (7.1: lỗi → dưới ô, giữ dữ liệu)
    DC->>S: transition(id, 'complete', afterSave = ghi payment_records)
    S->>DB: BEGIN; UPDATE status = Completed; INSERT payment_records; COMMIT
  else 6a. Ghi thanh toán sau
    V->>DC: POST /:id/complete {}
    A3->>V: (sau đó) form "Ghi nhận thanh toán"
    V->>DC: PUT /:id/payment { amount, method, note }
    DC->>CTX: canRecordPayment()? (khác Completed → 409)
    DC->>DB: INSERT … ON CONFLICT DO UPDATE payment_records
  end
  Note over V,DC: 5.1 – thao tác sai vòng đời (vd. Pending → complete, sửa ETA khi Completed) đều bị State Pattern chặn → 409 + banner
```

---

## 3. Lịch sử tuần 2 · Thiết kế lớp (Design Class)

```mermaid
classDiagram
  direction LR
  class DispatchPage {
    <<boundary – C-02 RescueDispatchView>>
    -status: RescueStatus filter
    -items: RescueRequest[]
    -detail: RescueRequest
    +load() polling 5 s
    +act(path, method, body, success) boolean
  }
  class Actions {
    <<boundary – nút theo trạng thái>>
  }
  class EtaForm
  class PaymentForm
  class RescueDispatchController {
    <<control – rescue-dispatch.api.ts>>
    +accept(id, etaMinutes)
    +reject(id, reason)
    +start(id)
    +updateEta(id, etaMinutes)
    +complete(id, payment?)
    +recordPayment(id, payment)
  }
  class RescueRequestStore {
    <<control – rescue-store.ts>>
    +transition(res, id, action, apply, afterSave)
  }
  class RescueRequestContext {
    <<State Pattern>>
    +accept(eta)
    +reject(reason)
    +start()
    +complete()
    +updateEta(eta)
    +canRecordPayment() boolean
  }
  class RescueRequest {
    <<entity>>
  }
  class PaymentRecord {
    <<entity>>
    +amount
    +method: CASH / BANK_TRANSFER / EWALLET
    +note
    +recordedAt
  }
  DispatchPage *-- Actions
  Actions *-- EtaForm
  Actions *-- PaymentForm
  DispatchPage ..> RescueDispatchController : apiFetch
  RescueDispatchController --> RescueRequestStore
  RescueDispatchController ..> PaymentRecord : upsert
  RescueRequestStore --> RescueRequestContext
  RescueRequestStore ..> RescueRequest
  RescueRequest "1" *-- "0..1" PaymentRecord
```

Các lớp PaymentForm và PaymentRecord trong sơ đồ lịch sử đã ngừng sử dụng. QuoteForm thu tổng giá một lần, PaymentPanel chỉ xác nhận và RescueRequestStore cập nhật trực tiếp dòng đơn theo [hợp đồng 2.2](../contracts/api-contract.md).

---

## 4. Đặc tả màn hình C-02 – Điều phối đơn cứu hộ (`/company/dispatch`, desktop 1440)

| Vùng | Control & dữ liệu | Sự kiện → xử lý |
|---|---|---|
| Thanh trên | "Điều phối đơn" (đang chọn), "Hồ sơ & dịch vụ" → C-01, "Tài khoản" | Điều hướng (C-01 có link ngược "Điều phối đơn cứu hộ" khi đã duyệt) |
| Bộ lọc | `SelectField` Trạng thái (Tất cả + 7 trạng thái); banner vàng "N yêu cầu đang chờ tiếp nhận" | Đổi lọc → tải lại ngay |
| Bảng đơn | Mã, Gửi lúc, Dịch vụ, Phương tiện, Khoảng cách, chip trạng thái; dòng đang chọn tô xanh | Polling 5 s; đơn Pending mới → toast; chạm mã → mở chi tiết |
| Chi tiết | Khách, SĐT (bấm gọi), loại xe, dịch vụ + giá, phân loại sự cố (AI / khách tự chọn), khoảng cách, địa chỉ, tọa độ, mô tả, ảnh (mở tab mới), ETA, lý do hủy/từ chối, thanh toán và bản đồ theo dõi | Tải lại đơn mỗi 5 giây. Khi đang di chuyển, cập nhật ETA và ghim xe mỗi giây |
| Thao tác | Tổng giá và ETA 1–600 phút khi báo giá. Chỉ cho rút và nêu lý do khi chờ khách. Mở thao tác bắt đầu sau duyệt. | Lỗi theo ô hiện dưới ô; 409 / lỗi mạng → banner đỏ + nút "Tải lại"; thành công → toast |
| Hộp thoại | Từ chối hoặc rút kèm lý do. “Đã xử lý xong” mở UC15. “Đã nhận đủ tiền” hoàn tất đơn. “Chưa” giữ nguyên dữ liệu. | Esc / Quay lại để đóng |

## 5. Việc còn mở
1. Gán phương tiện (`rescue_vehicles`) cho đơn khi nhận chưa có trong contract – đề xuất bàn ở họp Chủ Nhật nếu cần cho demo.
2. Thông báo đơn mới hiện chỉ là toast khi đang mở trang C-02 (polling); không có âm thanh / push.
