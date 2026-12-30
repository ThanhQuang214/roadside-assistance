# P3–P4 · Từ nhu cầu đến luồng gọi cứu hộ

Mục tiêu của MVP là để một người đi xe máy gọi được hỗ trợ trong tình huống thủng lốp, biết giá đã duyệt và tìm lại tiến độ. Các nhu cầu dưới đây là giả thuyết từ [hai chân dung](P2-HANH-TRINH.md). Mã UC dùng để đối chiếu [nghiệp vụ đang có](../../uml/use-case.md). Mã T chỉ [nhiệm vụ P6](P6-DANH-GIA.md).

## P3. User story và tiêu chí hoàn thành

| Story và nhu cầu | Yêu cầu có thể kiểm tra | Use case, màn hình và phép thử |
|---|---|---|
| US1 · Là người lái ở nơi lạ, tôi muốn xác nhận điểm hẹn khi GPS bị từ chối để thợ biết nơi đến. | R1 · Báo thiếu vị trí, cho đặt lại và xác nhận ghim. | UC03, S02-E/G/V/M, T1 |
| US2 · Là người đã nhập sự cố, tôi muốn sửa riêng điểm hẹn để khỏi nhập lại mô tả và số liên hệ. | R2 · Giữ dữ liệu khi trở về biểu mẫu và chỉ cho đi tiếp khi đủ thông tin. | UC03, S02 ↔ S03, T1 |
| US3 · Là người có lịch hẹn, tôi muốn so sánh giá và thời gian để chọn phương án phù hợp. | R3 · Hai thẻ dùng cùng đơn vị, nhãn ước tính và dấu chọn. | UC14, S03, T2 |
| US4 · Là người gọi cứu hộ, tôi muốn biết yêu cầu đã gửi để tránh gửi trùng. | R4 · Khóa nút lúc gửi, chuyển sang chờ báo giá kèm mã đơn. | UC03 → UC04, S03-L → S04-W, T2 |
| US5 · Là người trả tiền, tôi muốn kiểm tra phụ phí trước khi đồng ý để biết tổng phải trả. | R5 · Hiện giá cũ, phần chênh và tổng. Phải xác nhận để duyệt. Quay lại giữ nguyên đơn. | UC09 bước 3–4, S04-Q/D/A, T3 |
| US6 · Là người đang chờ, tôi muốn biết khi nào đội xuất phát để ước lượng lúc gặp thợ. | R6 · Phân biệt công ty đã nhận đơn với đội đã đi. Hiện mốc tính thời gian. | UC09 bước 5 và UC04, S04-A/T, T4 |
| US7 · Là người đã về trang chính, tôi muốn tìm lại đơn hiện tại để xem tiến độ mà không tạo đơn mới. | R7 · Lối vào ghi đúng mã và trạng thái, mở lại đúng tổng đã duyệt. | UC04, S01-T → S04-T, T4 |

### Story map theo thứ tự hoạt động

| Phạm vi | Xác định điểm hẹn | Chọn dịch vụ | Gửi đơn | Chốt tiền | Theo dõi |
|---|---|---|---|---|---|
| Cần cho luồng chính | US1, US2 | US3 | US4 | US5 | US6, US7 |
| Nên có khi mở rộng | Tra mốc theo tên | Mở rộng bán kính nếu trống | Thử gửi lại sau lỗi mạng | Từ chối giá kèm xác nhận | Hủy khi đơn còn chờ |
| Có thể bổ sung | Ảnh hiện trường thật | Xem chi tiết đánh giá | — | Giải thích từng phụ phí | Trao đổi theo đơn |

**Lý do ưu tiên.** Mất GPS có thể chặn toàn bộ yêu cầu. Giá trị so sánh chỉ xuất hiện khi người lái hiểu mình đang xem ước tính. Duyệt giá và theo dõi giải quyết hai quyết định khác nhau nên đều nằm trong đường chính. Thanh toán, đánh giá sau dịch vụ và quản trị nằm ngoài lần demo kết thúc ở trạng thái đang xử lý. Đây là phạm vi thử nghiệm UX. Ứng dụng đã triển khai một số chức năng mở rộng, gồm từ chối giá và hủy đơn.

**Giới hạn của v1.** Minh Long là phương án đối chiếu. Đơn mẫu chỉ đi tiếp với An Phát. Figma dùng dữ liệu cố định, HTML cho sửa trường mẫu. R2 cần được kiểm tra bằng dữ liệu chỉnh sửa trên cùng bản hỗ trợ nhập liệu trước khi kết luận. UC14 kết thúc khi có lựa chọn, UC03 kết thúc khi đã tạo đơn. Nút “Quay lại” ở S04-D chỉ đóng hộp thoại.

## P4. Phân tích nhiệm vụ

**Điểm bắt đầu.** Khách đã đăng nhập, xe máy thủng lốp và có thể chỉ ra một mốc gần nơi đứng. Khách cần kiểm tra địa điểm và mô tả triệu chứng. Hai thông tin người lái chưa thể tự biết là tổng tiền công ty đề nghị và lúc đội thực sự xuất phát. Do đó, sau khi gửi cần có phản hồi của công ty ở cả hai mốc.

**Task flow cho mục tiêu gửi một yêu cầu.** Mở trang chính → gọi cứu hộ → xác nhận vị trí và sự cố → tìm dịch vụ → chọn đơn vị → gửi một lần → thấy mã đơn chờ báo giá. Tiêu chí hoàn tất tác vụ này là có mã đơn.

**User flow cho toàn bộ tình huống.** Các đường đứt là sự kiện hệ thống hoặc công ty mô phỏng. Hai quyết định của người lái nằm ở khâu kiểm tra vị trí và duyệt giá.

```mermaid
flowchart TD
  home["S01 · Trang chính"] -->|Gọi cứu hộ ngay| form["S02 · Thông tin sự cố"]
  form --> gps{"Có điểm hẹn phù hợp?"}
  gps -->|Có| pick["S03 · So sánh đơn vị"]
  gps -->|Thiếu GPS| err["S02-E · Báo thiếu vị trí"]
  err -->|Đặt ghim| pin["S02-G · Chọn điểm"]
  pin -->|Chạm bản đồ| verify["S02-V · Kiểm tra mốc"]
  verify -->|Đặt lại| pin
  verify -->|Xác nhận| fixed["S02-M · Đã ghim"]
  fixed -->|Tìm cứu hộ| pick
  pick -->|Sửa thông tin| form
  pick -->|Xem Minh Long| alt["S03-B · Chỉ so sánh"]
  alt -->|Chọn An Phát| pick
  pick -->|Gửi An Phát| lock["S03-L · Đang gửi"]
  lock -.-> waitQ["S04-W · Chờ báo giá"]
  waitQ -.-> quote["S04-Q · Chờ khách duyệt"]
  quote -->|Duyệt giá| dialog["S04-D · Xác nhận"]
  dialog -->|Quay lại| quote
  dialog -->|Đồng ý| accepted["S04-A · Chờ xuất phát"]
  accepted -.-> travel["S04-T · Đội đã đi"]
  travel -->|Về trang chính| active["S01-T · Có đơn"]
  active -->|Xem đơn 19| travel
```

### Kiến trúc thông tin và điều hướng

| Vị trí trong sitemap | Nội dung được nhóm | Cách đi đến và quay lại |
|---|---|---|
| Trang chính S01 / S01-T | Điểm hiện tại, tạo yêu cầu, đơn đang xử lý nếu có | Nút chính mở biểu mẫu. Thẻ đơn hiện tại mở chi tiết. |
| Trang chính → Tạo yêu cầu → Bước 1 | Điểm hẹn, phương tiện, mô tả, liên hệ và ảnh | “Sửa vị trí” mở bước chọn ghim. “Tìm cứu hộ” tiếp tục. |
| Trang chính → Tạo yêu cầu → Bước 2 | Dịch vụ, các thẻ đơn vị và giá ước tính | “Sửa thông tin” về bước 1. “Gửi yêu cầu” tạo đơn. |
| Trang chính → Đơn hiện tại | Mã đơn, công ty, báo giá, trạng thái và thời gian | Hộp thoại giữ người dùng trong ngữ cảnh đơn. Từ trạng thái đang đi có thể về trang chính. |

Hai bước tạo yêu cầu có thứ tự phụ thuộc, nên dùng nút đi tiếp và liên kết sửa thay cho việc cho phép nhảy bước bằng tab. Các trạng thái chờ cùng thuộc một trang chi tiết. Chính người cần hành động tiếp quyết định nội dung ưu tiên của trang. Đối chiếu [phần trình bày P4–P5](../B/THIET-KE.md) với [UC09](../../uml/uc09.md).

Căn cứ phương pháp gồm *Thực hành UX.docx*, Bài 3–4, *P3 Feature set – MVP*, slide 57, 59–62, 74–75, *P4 Flow IA design*, slide 18, 43 và *P4 User Flow IA*, slide 20, 38–49.
