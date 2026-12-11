# M4 – Tuần 3: Trao đổi thông tin đơn giản & Cẩm nang sự cố

Hệ thống hỗ trợ sự cố xe trên đường · Người phụ trách: M4 · Use Case: **UC07 Trao đổi thông tin theo mã đơn cứu hộ**, mục **Hướng dẫn tự xử lý sự cố cơ bản** (màn hình S05).
Hợp đồng: [api-contract.md §1.4, §3.7](../contracts/api-contract.md) · Bảng `messages` trong [schema.sql](../contracts/schema.sql).

Sơ đồ viết bằng Mermaid (dán vào <https://mermaid.live> để xuất PNG cho báo cáo).

---

## 1. Mã nguồn

| File | Lớp thiết kế | Nội dung |
|---|---|---|
| [`src/feedback-chat/chat.api.ts`](../../src/feedback-chat/chat.api.ts) | `ChatController` | `GET /api/rescue-requests/:id/messages?afterId=`, `POST /api/rescue-requests/:id/messages` |
| [`src/feedback-chat/feedback-validation.ts`](../../src/feedback-chat/feedback-validation.ts) | `FeedbackValidator` | `validateMessage` (1–1000 ký tự) – dùng chung API và form |
| [`src/feedback-chat/ChatPanel.tsx`](../../src/feedback-chat/ChatPanel.tsx) | `ChatPanel` | Khung chat dùng chung: S04 (người gặp sự cố) và C-02 (công ty) |
| [`src/feedback-chat/GuidePage.tsx`](../../src/feedback-chat/GuidePage.tsx) | `GuideView` | Màn hình S05 `/guide` (không cần đăng nhập), mở thẳng mục `/guide#FLAT_TIRE` |
| [`TrackRequestPage.tsx`](../../src/rescue-request/TrackRequestPage.tsx), [`DispatchPage.tsx`](../../src/rescue-request/DispatchPage.tsx), [`RescueHomePage.tsx`](../../src/rescue-request/RescueHomePage.tsx) | – | Gắn `ChatPanel` (S04, C-02) và lối vào cẩm nang (S01, S04) |
| [`feedback.test.ts`](../../src/feedback-chat/feedback.test.ts), [`feedback.ui.test.tsx`](../../src/feedback-chat/feedback.ui.test.tsx) | Test | API chat; UI khung chat |

Không dùng WebSocket: đúng Tech Stack (polling), chat polling **3 giây** (nhanh hơn 5 giây của trạng thái đơn vì hội thoại cần phản hồi nhanh), chỉ lấy tin mới (`afterId`) nên mỗi lượt rất nhẹ.

---

## 2. Biểu đồ trình tự – UC07

```mermaid
sequenceDiagram
  autonumber
  actor A2 as Người gặp sự cố (A2)
  participant VU as ChatPanel (S04)
  participant CC as ChatController
  participant DB as SQLite
  participant VC as ChatPanel (C-02)
  actor A3 as Công ty cứu hộ (A3)

  loop mỗi 3 giây (khi đơn còn Pending / Accepted / InProgress / AwaitingPayment)
    VU->>CC: GET /rescue-requests/:id/messages?afterId=<id tin cuối>
    CC->>CC: findRequest – không phải chủ đơn / công ty được giao → 404
    CC->>DB: UPDATE messages SET read_at WHERE người gửi ≠ tôi AND read_at IS NULL
    CC->>DB: SELECT … WHERE id > afterId ORDER BY id
    CC-->>VU: { items } → nối vào cuối, bỏ tin trùng id, cuộn xuống
  end
  A2->>VU: Nhập "Tôi đứng cạnh cây xăng", "Gửi"
  VU->>VU: validateMessage (rỗng / > 1000 → lỗi dưới ô, không gọi API)
  VU->>CC: POST /rescue-requests/:id/messages { content }
  alt Đơn đã kết thúc
    CC-->>VU: 409 CONFLICT "Đơn cứu hộ đã kết thúc…"
  else Lỗi mạng
    CC--xVU: lỗi → hiện dưới ô, GIỮ nội dung để gửi lại
  else Hợp lệ
    CC->>DB: INSERT messages (sender_user_id = người đăng nhập)
    CC-->>VU: 201 { message }
    VU->>CC: GET …?afterId=<id tin cuối> (không tự chèn tin vừa gửi)
    CC-->>VU: tin vừa gửi + tin bên kia gửi xen giữa (nếu có)
  end
  VC->>CC: (lượt polling kế tiếp của công ty) GET …?afterId=…
  CC-->>VC: { items: ["Tôi đứng cạnh cây xăng"] }
  A3->>VC: Trả lời "10 phút nữa đội tới" (luồng tương tự)
  Note over VU,VC: Đơn kết thúc → khung chat tải lịch sử một lần, ẩn ô nhập, hiện "chỉ xem lại được tin nhắn"
```

**Vì sao gửi xong không tự chèn tin:** nếu chèn tin vừa gửi (id 7) rồi đặt `afterId = 7`, tin bên kia gửi xen giữa (id 6) sẽ không bao giờ được tải. Tải lại theo `afterId` cũ lấy đủ cả hai; hai lượt tải chồng nhau được khử trùng theo `id`.

---

## 3. Thiết kế lớp (Design Class)

```mermaid
classDiagram
  direction LR
  class ChatPanel {
    <<boundary – S04 / C-02>>
    +requestId
    +otherName
    +canSend: boolean
    -messages: Message[]
    -lastId: number
    +load() polling 3 s
    +send()
  }
  class GuidePage {
    <<boundary – S05 GuideView>>
    -SAFETY: string[]
    -GUIDES: incidentType → tips[]
  }
  class ChatController {
    <<control – chat.api.ts>>
    +listMessages(requestId, afterId) Message[]
    +sendMessage(requestId, content) Message
  }
  class RescueRequestStore {
    <<control – rescue-store.ts>>
    +findRequest(res, id) RescueRequest
  }
  class FeedbackValidator {
    +validateMessage(content) FieldError
  }
  class Message {
    <<entity>>
    +id
    +requestId
    +senderUserId
    +content: 1..1000
    +createdAt
    +readAt
  }
  class RescueRequest {
    <<entity>>
    +status
  }
  class User
  <<entity>> User
  ChatPanel --> ChatController : GET/POST …/messages
  ChatPanel ..> FeedbackValidator
  ChatController ..> FeedbackValidator
  ChatController --> RescueRequestStore : quyền xem đơn (404)
  ChatController --> Message
  Message "*" --> "1" RescueRequest
  Message "*" --> "1" User : người gửi
  GuidePage ..> IncidentType : 6 nhãn §4 (trừ OTHER)
```

Quyền chat dùng lại `requireRequestViewer` + `findRequest` của luồng đơn cứu hộ: USER chỉ chat trên đơn của mình, COMPANY (đã duyệt) chỉ trên đơn được giao, ADMIN không có quyền (403).

---

## 4. Đặc tả màn hình

### 4.1 Khung chat (S04 mobile 390 – dưới thẻ đơn vị cứu hộ; C-02 desktop – cuối khung chi tiết đơn)

| Control | Quy tắc / Sự kiện |
|---|---|
| Tiêu đề | "Trao đổi với <tên công ty>" (S04) / "Trao đổi với <tên khách>" (C-02) |
| Vùng tin nhắn | `role="log"`, cao tối đa 288 px, tự cuộn xuống khi có tin mới. Tin của mình: bong bóng nền `primary`, căn phải, "Bạn · 10:05"; tin bên kia: nền trắng viền, căn trái, "<tên> · 10:06". Rỗng → "Chưa có tin nhắn nào." |
| Ô "Tin nhắn" | Tối đa 1000 ký tự; rỗng mà gửi → "Tin nhắn phải có từ 1 đến 1000 ký tự." |
| Nút "Gửi" | Primary, đang gửi → "Đang gửi…". Thành công → xóa ô nhập. Lỗi → thông báo dưới ô, giữ nội dung |
| Mất kết nối khi polling | Banner vàng "Chưa tải được tin nhắn mới: …", tự hết khi lượt sau thành công |
| Đơn đã kết thúc | Ẩn ô nhập, hiện "Đơn cứu hộ đã kết thúc, chỉ xem lại được tin nhắn." |

### 4.2 S05 – Cẩm nang tự xử lý sự cố (`/guide`, mobile 390)

| Vùng | Nội dung / Quy tắc |
|---|---|
| "An toàn trước tiên" | Thẻ viền đỏ, luôn mở: đèn cảnh báo, biển cảnh báo, đứng sau hộ lan trên cao tốc, số khẩn cấp 113/114/115 |
| 6 mục theo loại sự cố | `<details>` (chạm mở/đóng, cao ≥ 48 px): Thủng lốp, Hết ắc quy, Hết nhiên liệu, Hỏng động cơ, Tai nạn, Kẹt khóa – mỗi mục 4 bước, câu cuối gợi ý đúng loại dịch vụ cần gửi |
| Mở thẳng mục | `/guide#DEAD_BATTERY` mở sẵn mục tương ứng (S04 dùng nhãn AI của đơn) |
| Cuối trang | Ghi chú "chỉ mang tính tham khảo" + nút "Gọi cứu hộ ngay" (56 px, Danger) |

### 4.3 Sơ đồ chuyển màn hình – bổ sung Tuần 3

```mermaid
flowchart LR
  subgraph A2["Người gặp sự cố (mobile)"]
    S01[S01 Trang chính] -->|Gọi cứu hộ ngay| S02[S02 Tạo yêu cầu]
    S01 -->|Cẩm nang tự xử lý sự cố| S05[S05 Cẩm nang]
    S02 --> S03[S03 Chọn đơn vị]
    S03 -.->|★ n đánh giá| D1([Hộp thoại đánh giá công ty])
    S03 --> S04[S04 Theo dõi + Chat]
    S04 -->|Trước khi xử lý xong: xem cẩm nang| S05
    S04 -.->|Hoàn tất| R1([Khối đánh giá trên S04])
    S05 -->|Gọi cứu hộ ngay| S02
  end
  subgraph A3["Công ty (desktop)"]
    C01[C-01 Hồ sơ & dịch vụ] <--> C02[C-02 Điều phối + Chat]
  end
  subgraph A4["Quản trị (desktop, sidebar)"]
    AD01[AD-01 Thẩm định] <--> AD02[AD-02 Thống kê]
    AD02 <--> AD03[AD-03 Kiểm duyệt đánh giá]
    AD01 <--> AD03
  end
```

---

## 5. Kết quả kiểm thử

| Test | Nội dung | Kết quả |
|---|---|---|
| `feedback.test.ts` – UC07 | Khách và công ty gửi/nhận, nội dung được trim; GET của công ty đánh dấu đã đọc tin khách nhưng không đánh dấu tin của chính mình; `afterId` chỉ trả tin mới; công ty khác / người dùng khác → 404; ADMIN → 403; `afterId=-1`, nội dung rỗng / 1001 ký tự → 400 đúng `field`; đơn Completed → gửi 409, vẫn xem được lịch sử | pass |
| `feedback.ui.test.tsx` – ChatPanel | Hiện tin hai bên đúng nhãn "Bạn" / tên bên kia; gửi rỗng → lỗi; lỗi mạng → giữ nội dung; gửi lại → xóa ô, tải `afterId=2`, hiện tin mới; `canSend=false` → không có ô nhập | pass |
| Hồi quy Tuần 2 (`ui-flow.ui.test.tsx`) | Cập nhật mock cho API tin nhắn; kiểm "thử lại" bằng lần gọi thứ 2 thay vì lần gọi cuối (khung chat gọi thêm API) | pass |

---

## 6. Việc còn mở

1. Hiện "Đã xem" / số tin chưa đọc (dữ liệu `readAt` đã có, UI chưa dùng) – ví dụ chấm báo trên danh sách đơn C-02.
2. Gửi ảnh trong chat (dùng lại `POST /uploads`) – chưa có trong contract.
3. Cập nhật Screen Transition Diagram (PDF) và Figma theo mục 4.3; chụp màn hình S05, AD-02, AD-03 cho chương Thiết kế giao diện (Tuần 4).
