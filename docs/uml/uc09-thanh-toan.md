# UC09 – Tiếp nhận và xử lý yêu cầu cứu hộ · UC15 – Xác nhận thanh toán cứu hộ

**Quy tắc đã chốt sau `f12d6b4`** nằm ở [mục 4](#4-giá-chốt-và-xác-nhận-thanh-toán). Tại mốc đó, công ty báo xử lý xong đã đưa đơn sang Completed. Theo [vòng đời mới](duyet-gia-cuu-ho.puml), đơn chờ [xác nhận thanh toán](xac-nhan-thanh-toan.puml) và chỉ hoàn tất khi công ty xác nhận đã nhận đủ. Bỏ bước khách xác nhận dịch vụ riêng.

**Mốc đối chiếu `b271abe`.** Mục 1–3 và [sơ đồ hoạt động cũ](uc09-thanh-toan.puml) chỉ mô tả phiên bản có biểu mẫu nhập tiền. Giữ để truy vết chênh lệch khi sửa [UC09](uc09.md), [hợp đồng §2, §3.4](../contracts/api-contract.md) và các sơ đồ liên quan. [Đề bài](../topic.pdf) §4.2 bước 6 đặt hoàn tất dịch vụ và ghi nhận thông tin thanh toán trong cùng quy trình. Việc chốt giá và hai bên xác nhận là lựa chọn nghiệp vụ của nhóm.

## 1. Ranh giới giữa hai kết quả

| Nội dung | UC09 | Ghi nhận thanh toán cứu hộ |
|---|---|---|
| Mục tiêu của A3 | Quyết định tiếp nhận và cập nhật tiến độ cứu hộ | Lưu hoặc đính chính thông tin khoản tiền của một đơn |
| Kết quả | Đơn bị từ chối hoặc được xử lý đến khi hoàn tất | Có một bản ghi với số tiền, phương thức, ghi chú nếu có và thời điểm ghi gần nhất |
| Bằng chứng | Trạng thái cùng thông tin phản hồi của đơn | Bản ghi của công ty. Ứng dụng không chuyển tiền, không đối soát ngân hàng, chưa có xác nhận của khách |
| Liên hệ | Có thể kết thúc ở Completed khi chưa ghi tiền | Có thể ghi cùng lúc hoàn tất hoặc quay lại đơn đã hoàn tất. Đánh giá của khách độc lập với việc ghi tiền |

Trong mô hình dữ liệu, một đơn có **0 hoặc 1** bản ghi. Không có bản ghi chỉ chứng minh hệ thống chưa lưu thông tin. Không suy diễn khách còn nợ. Cũng chưa có dữ liệu để kết luận khách đã xác nhận khoản tiền. Ghi chú được trả về cả trong dữ liệu đơn của khách, dù giao diện khách chỉ hiển thị số tiền và phương thức.

## 2. Đặc tả phiên bản nhập tiền cũ

**Tác nhân chính** là A3, đại diện công ty đã được duyệt, tài khoản hoạt động và có phiên hợp lệ. Đơn thuộc công ty. A2 đọc kết quả trên trang theo dõi của mình. A2 không tham gia thao tác lưu. Chưa có actor cổng thanh toán.

**Kích hoạt** khi A3 muốn ghi khoản thanh toán cùng lúc hoàn tất cứu hộ hoặc mở lại đơn để ghi hay sửa. Hai cách bắt đầu có điều kiện khác nhau.

### Luồng chính khi ghi sau

1. A3 mở một đơn Completed trên màn hình C-02.
2. Hệ thống hiển thị chi tiết và biểu mẫu. Khi chưa có bản ghi, biểu mẫu gợi ý giá ước tính của đơn, tiền mặt và ghi chú trống.
3. A3 kiểm tra, nhập số tiền thực tế, chọn phương thức, có thể thêm ghi chú và chọn **Lưu thanh toán**.
4. Hệ thống kiểm tra quyền trên đơn, dữ liệu và điều kiện Completed, rồi lưu khoản tiền theo mã đơn.
5. Hệ thống trả chi tiết đơn mới nhất và báo thành công. Trạng thái vẫn là Completed. A2 có thể xem thông tin khi tải lại đơn.

### Luồng thay thế

- **Ghi ngay trong UC09.** Với đơn InProgress, A3 chọn **Hoàn tất cứu hộ**. Hộp thoại điền sẵn giá ước tính và tiền mặt. Chọn **Hoàn tất & lưu thanh toán** sẽ chuyển đơn sang Completed và ghi khoản tiền trong cùng giao dịch dữ liệu. Nếu lưu thất bại, cả hai thay đổi bị hủy.
- **Để sau.** Trong hộp thoại trên, A3 chọn **Ghi thanh toán sau**. Hệ thống hoàn tất đơn và bỏ qua các ô trong hộp thoại. Không lưu bản nháp, không tạo khoản 0 đồng. UC09 kết thúc tại đây. Mở lại và ghi tiền là tùy chọn.
- **Sửa khoản đã ghi.** Khi mở đơn Completed đã có bản ghi, biểu mẫu khởi tạo từ giá trị hiện tại. A3 sửa rồi lưu. Bản ghi mới thay thế dữ liệu cũ và cập nhật thời điểm ghi. Chưa lưu lịch sử hoặc lý do sửa.

### Dữ liệu và ngoại lệ

| Tình huống | Hành vi hiện tại |
|---|---|
| Số tiền | Số nguyên VND từ 0 trở lên. Giá ước tính chỉ là giá trị điền sẵn. |
| Phương thức, ghi chú | Tiền mặt, chuyển khoản hoặc ví điện tử. Ghi chú tùy chọn tối đa 255 ký tự. |
| Gửi kèm khoản sai dữ liệu | Báo lỗi. Nếu đang hoàn tất, đơn vẫn InProgress. Nếu đang sửa, khoản cũ được giữ nguyên. |
| Ghi riêng trước Completed hoặc hoàn tất lại | Với dữ liệu hợp lệ, API từ chối bằng 409. |
| A2 yêu cầu ghi tiền hoặc A3 chọn đơn của công ty khác | Không được phép. API từ chối sai vai trò bằng 403 và ẩn đơn ngoài phạm vi bằng 404. |
| Mất kết nối sau khi bấm lưu | Phía giao diện chưa biết kết quả. Cần đọc lại đơn để xác định trạng thái lưu trước khi quyết định gửi lại. |

Đối chiếu [C-02](../../src/rescue-request/DispatchPage.tsx) dòng 152–157, 222–228 và 263–294, [kiểm tra dữ liệu](../../src/rescue-request/rescue-validation.ts) dòng 58–64, [API](../../src/rescue-request/rescue-dispatch.api.ts) dòng 14–19 và 44–63, [quyền và giao dịch](../../src/rescue-request/rescue-store.ts), [dữ liệu](../contracts/schema.sql) dòng 143–151 và [S04](../../src/rescue-request/TrackRequestPage.tsx) dòng 31–34, 97–101.

## 3. Các tình huống đã tái hiện

Dùng router Express thật, SQLite trong bộ nhớ, bản đồ ngoại tuyến. Thử thêm hai trang React bằng Testing Library và jsdom với API cục bộ, thay bản đồ và chat bằng thành phần rỗng. Đây là thử nghiệm tạm, chưa thêm vào bộ kiểm thử của dự án.

| Ca | Kết quả kiểm tra | Nhận định |
|---|---|---|
| Ghi ngay | Giá ước tính 150.000, hoàn tất kèm 180.000 tiền mặt thành công. Hoàn tất lại trả 409. A2 ghi tiền trả 403. | Hai loại giá có ý nghĩa riêng. |
| Ghi sai | Ghi riêng khi InProgress trả 409. Hoàn tất kèm số âm trả 400, đơn vẫn InProgress, chưa có khoản tiền. | Phân biệt bỏ qua toàn bộ khoản với gửi khoản sai. |
| Ghi sau | Hoàn tất không ghi tiền, khách đánh giá 4 sao, A3 ghi tiền sau thành công. | UC06 không cần có bản ghi thanh toán. |
| Giá trị điền sẵn | A3 nhập 180.000 rồi chọn ghi sau. Không có bản ghi, biểu mẫu hiện lại 150.000 tiền mặt. | Nên nói rõ dữ liệu nhập dở bị bỏ qua. |
| Cập nhật của khách | A2 đang xem đơn Completed chưa ghi tiền. Sau khi A3 ghi 180.000 chuyển khoản, chờ hơn 5 giây không có lượt tải chi tiết mới. Mở lại mới thấy nhãn “Đã thanh toán”. | [Cơ chế làm mới](../../src/shared/ui/use-polling.ts) dừng theo trạng thái đơn, trong khi thông tin tiền vẫn thay đổi được. |
| **Ghi đè ngoài ý muốn** | A3 mở biểu mẫu 180.000 chuyển khoản. Một lượt khác cập nhật 200.000 ví điện tử. Sau lần tự tải, chi tiết hiện 200.000 nhưng biểu mẫu vẫn 180.000. Chỉ sửa ghi chú rồi lưu đã đưa dữ liệu về 180.000 chuyển khoản. | **Lỗi tái hiện được.** Cần xử lý cả đồng bộ biểu mẫu và xung đột khi lưu. |
| Sửa về 0 | API nhận khoản 0 đồng, bảng chỉ còn một bản ghi của đơn. | Trong mô hình mới cả hai bên chỉ xác nhận, không gửi số tiền. |

## 4. Giá chốt và xác nhận thanh toán

### Quy tắc đã chốt

1. **Khách phải duyệt giá trên ứng dụng trước khi công ty lên đường.** Công ty A3 báo trước mọi phụ phí và một tổng giá. Chính chủ đơn A2 phải đồng ý với tổng giá đó, kể cả khi giá bằng giá niêm yết. Trao đổi qua chat, đã xem thông báo hoặc im lặng đều chưa phải đồng ý.
2. **Giá khách duyệt là giá cuối cùng.** Giữ nguyên trong lúc di chuyển, cứu hộ và thanh toán, kể cả khi giá gói ở UC08 thay đổi. Phụ phí chưa thỏa thuận là vi phạm. Không quản lý tiền bo, chênh lệch, công nợ hay sửa giá sau khi chốt.
3. **Khi A3 báo đã xử lý xong**, đơn chuyển sang Chờ thanh toán (AwaitingPayment). Hai bên xem một tổng giá chỉ đọc. Tiền giao nhận ngoài ứng dụng. Không nhập số tiền hoặc phương thức, không giữ tiền hộ.
4. **Chỉ khi A3 xác nhận đã nhận đủ tiền**, hệ thống ghi nhận Đã thanh toán (Paid) và Hoàn tất (Completed) trong cùng lần cập nhật. Nếu A2 chưa bấm, hệ thống tự ghi nhận khách đã trả. Nếu chỉ A2 báo đã trả, đơn vẫn chờ A3. Đánh giá hoàn toàn tùy chọn.

Ví dụ gói niêm yết 150.000 đồng và phụ phí đêm 30.000 đồng. Nếu A2 duyệt 180.000 đồng thì hai màn hình thanh toán chỉ hiện 180.000 đồng. Nếu A2 đã duyệt 150.000 đồng, công ty không được cộng thêm 30.000 đồng sau đó.

### Duyệt giá trong UC09

[Sơ đồ UC09](duyet-gia-cuu-ho.puml) mô tả [vòng đời của một đơn](../../src/shared/state/rescue-request-state.ts). Hai bước chờ cùng thuộc Pending. A2 có thể hủy yêu cầu ở cả hai bước theo UC05. Khi đã có báo giá, A2 còn có thể từ chối giá với lý do “Không đồng ý giá”.

| Tình huống | Hành động | Kết quả |
|---|---|---|
| Pending, chưa báo giá | A3 gửi một tổng giá gồm phụ phí đã thông báo và thời gian dự kiến đến (ETA) | Pending, hiển thị “Chờ khách duyệt giá”. Chưa được bắt đầu. |
| Chờ khách duyệt | A2 đồng ý đúng báo giá còn hiệu lực của đơn | Lưu tổng giá được duyệt, người duyệt và thời điểm. Chuyển Accepted. A3 có thể bắt đầu. |
| Chờ khách duyệt | A2 từ chối giá | [UC09, nhánh 4b](uc09.md) kết thúc đơn ở Cancelled với lý do “Không đồng ý giá”. Khách có thể tìm đơn vị khác. |
| Chờ khách duyệt | A2 chưa phản hồi | Giữ Pending, không tự duyệt hoặc tự hủy theo thời gian. |
| Chờ khách duyệt | A3 rút đề nghị và nêu lý do | Rejected. Báo giá hết hiệu lực. A2 có thể tìm công ty khác. |
| Pending, chưa báo giá | A3 từ chối kèm lý do hoặc A2 hủy | Rejected nếu A3 từ chối, Cancelled nếu A2 hủy. Không được gửi hoặc duyệt giá cho đơn đã kết thúc. |
| Accepted | A3 bắt đầu di chuyển | InProgress. Kiểm tra lại đơn đã được chính A2 duyệt giá. |
| InProgress | A3 chọn “Đã xử lý xong” | AwaitingPayment. Mở UC15 ở Unconfirmed. Chưa có thời điểm hoàn tất đơn. |

**Mỗi đơn chỉ có một báo giá.** Nếu khách đồng ý cùng lúc với yêu cầu hủy hoặc rút, chỉ thao tác hợp lệ đầu tiên được ghi. Bên còn lại tải lại trạng thái. Không cho duyệt lại báo giá đã hết hiệu lực.

**Tìm công ty khác sau Cancelled hoặc Rejected.** Từ [S04](../../src/rescue-request/TrackRequestPage.tsx), chủ đơn có thể đến thẳng [S03](../../src/rescue-request/CreateRequestPage.tsx). Hệ thống giữ thông tin sự cố và loại dịch vụ, tải lại các lựa chọn hiện hành (UC14). Khách có thể sửa thông tin hoặc dừng tại đây. Chỉ khi khách chọn lại công ty, gói dịch vụ và xác nhận gửi (UC03) mới có mã đơn Pending mới. Đơn cũ giữ nguyên. Báo giá, ETA và xác nhận của đơn cũ không chuyển sang đơn mới.

### UC15 – Xác nhận thanh toán cứu hộ

[Sơ đồ thanh toán](xac-nhan-thanh-toan.puml) bắt đầu khi đơn vào AwaitingPayment. Trước đó chưa có trạng thái thanh toán. Chỉ chủ đơn A2 được báo đã trả và đúng công ty A3 được xác nhận đã nhận đủ. Giữ nguyên giá đã duyệt.

| Thanh toán hiện tại | Sự kiện | Kết quả trên cùng đơn |
|---|---|---|
| Unconfirmed | A2 báo đã trả | Reported · Chờ công ty xác nhận. Đơn vẫn AwaitingPayment. |
| Unconfirmed | A3 xác nhận đã nhận đủ trước | Paid và Completed. A2 không cần bấm thêm. |
| Reported | A3 xác nhận đã nhận đủ | Paid và Completed. |

Chọn “Chưa” hoặc im lặng giữ nguyên trạng thái. Chỉ cần ba trạng thái trên. Khi đã thanh toán, hai bên cùng thấy kết quả và không cần bấm thêm. Không cần lưu nguồn xác nhận hoặc lịch sử thao tác thanh toán. Khi gửi lặp, đồng thời hoặc phản hồi cũ đến muộn, trạng thái đã thanh toán không được lùi về chờ. Hệ thống không xác minh giao dịch ngân hàng.

### UC04 và UC06 sau khi xử lý xong

[Đề bài](../topic.pdf) §4.1 bước 8 đề cập xác nhận dịch vụ và đánh giá. Nhóm chọn kết thúc đơn qua UC15, bỏ thao tác “Đã nhận dịch vụ” ở UC04. Không suy diễn khách đã trực tiếp xác nhận dịch vụ từ việc công ty nhận tiền. Không có UC16.

S04 hiển thị “Chờ thanh toán” hoặc “Chờ công ty xác nhận” theo tiến độ UC15. Khi đơn Completed, chủ đơn có thể gửi một đánh giá (UC06) hoặc bỏ qua. Không có bước xác nhận kèm đánh giá. UC12 chỉ tính hoàn tất từ lúc A3 xác nhận nhận đủ. UC13 chặn khóa công ty trong cả hai tình huống chờ thanh toán.

## 5. Truy vết và ca kiểm tra mô hình đích

| Phần cần đối chiếu | Ca đạt | Dấu hiệu sai |
|---|---|---|
| [UC03 và UC14](use-case.md) → UC09 | Giá đề xuất, giá khách duyệt cùng mã đơn. Giá đã duyệt giữ nguyên dù công ty sửa giá gói | Lấy giá gói mới nhất khi thanh toán |
| [Sequence UC09](../report/diagrams/seq-uc09-dieu-phoi.puml) và [thiết kế M3](../design/M3-tuan2-dieu-phoi.md) | Chỉ A2 duyệt giá. Chặn bắt đầu trước khi duyệt, kể cả khi gọi API trực tiếp | A3 tự duyệt, chấp nhận mặc định hoặc bắt đầu sau khi khách từ chối |
| [UC05](use-case.md), UC12 và UC13 | Trong lúc Pending chờ giá, vẫn cho khách hủy và chặn khóa công ty còn đơn mở. Xác định riêng thời điểm A3 phản hồi và A2 duyệt giá | Tính thời gian khách chờ duyệt là thời gian công ty chưa phản hồi |
| [C-02](../report/diagrams/screen-a3.puml) và [S04](../../src/rescue-request/TrackRequestPage.tsx) | A3 xác nhận trước thì cả hai thấy đơn hoàn tất. A2 báo trước thì tiếp tục chờ A3 | Hiện Hoàn tất ngay khi A3 xử lý xong hoặc A2 báo đã trả |
| [Máy trạng thái đơn](../report/diagrams/state-rescue-request.puml) và [lớp phân tích](../report/diagrams/class-analysis-tong-the.puml) | Paid và Completed luôn đi cùng nhau. Ghi thời điểm hoàn tất đúng một lần | Đơn Completed chưa Paid, mất giá đã duyệt hoặc ghi lùi trạng thái |
| UC04 và UC06 | Chỉ mở đánh giá sau Completed. Không đánh giá vẫn hoàn tất | Cần thêm bước xác nhận dịch vụ, bắt khách đánh giá hoặc cho đánh giá lúc đang chờ tiền |

Đối chiếu [TC37 và TC38](../../scripts/system-test.ts) tại `f12d6b4` cho hai tình huống đổi công ty và chặn khóa khi chờ duyệt giá. Các hình trong `docs/report` ở bảng trên là đối tượng cần rà soát.
