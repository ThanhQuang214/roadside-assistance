# UC09 – Tiếp nhận và xử lý yêu cầu cứu hộ · UC15 – Xác nhận thanh toán cứu hộ

**Quy tắc hiện hành** nằm ở [mục 4](#4-giá-chốt-và-xác-nhận-thanh-toán) cùng hai sơ đồ [duyệt giá](duyet-gia-cuu-ho.puml) và [thanh toán](xac-nhan-thanh-toan.puml). Khách phải duyệt giá trước khi công ty lên đường. Khi công ty xác nhận đã nhận đủ, hệ thống ghi nhận khách đã trả, kể cả khi khách chưa bấm. Quy tắc này thay thế phương án nhập số thực thu, sửa khoản tiền và lưu lịch sử sửa giá.

**Mốc đối chiếu `b271abe`.** Mục 1–3 và [sơ đồ hoạt động cũ](uc09-thanh-toan.puml) chỉ mô tả phiên bản có biểu mẫu nhập tiền. Giữ để truy vết chênh lệch khi sửa [UC09](uc09.md), [hợp đồng §2, §3.4](../contracts/api-contract.md) và các sơ đồ liên quan. [Đề bài](../topic.pdf) §4.2 bước 6 đặt hoàn tất dịch vụ và ghi nhận thông tin thanh toán trong cùng quy trình. Việc chốt giá và hai bên xác nhận là lựa chọn nghiệp vụ của nhóm.

## 1. Ranh giới giữa hai kết quả

| Nội dung | UC09 | Ghi nhận thanh toán cứu hộ |
|---|---|---|
| Mục tiêu của A3 | Quyết định tiếp nhận và cập nhật tiến độ cứu hộ | Lưu hoặc đính chính thông tin khoản tiền của một đơn |
| Kết quả | Đơn bị từ chối hoặc được xử lý đến khi hoàn tất | Có một bản ghi với số tiền, phương thức, ghi chú nếu có và thời điểm ghi gần nhất |
| Bằng chứng | Trạng thái cùng thông tin phản hồi của đơn | Bản ghi của công ty. Ứng dụng không chuyển tiền, không đối soát ngân hàng, chưa có xác nhận của khách |
| Liên hệ | Có thể kết thúc ở Completed khi chưa ghi tiền | Có thể ghi cùng lúc hoàn tất hoặc quay lại đơn đã hoàn tất. Đánh giá của khách độc lập với việc ghi tiền |

Trong mô hình dữ liệu, một đơn có **0 hoặc 1** bản ghi. Không có bản ghi chỉ chứng minh hệ thống chưa lưu thông tin. Không suy diễn khách còn nợ. Cũng chưa có dữ liệu để kết luận khách đã xác nhận khoản tiền. Ghi chú được trả về cả trong dữ liệu đơn của khách, dù giao diện khách chỉ hiển thị số tiền và phương thức.

## 2. Đặc tả hiện trạng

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
3. **Sau khi hoàn tất cứu hộ**, chỉ hiện một số tiền, chỉ đọc. Khách có thể báo đã trả. Công ty có thể xác nhận đã nhận đủ ngay cả khi khách chưa bấm. Tiền giao nhận ngoài ứng dụng. Không nhập số tiền hoặc phương thức, không giữ tiền hộ.
4. **Khi A3 xác nhận đã nhận đủ, thanh toán hoàn tất.** Nếu A2 chưa bấm thì tự ghi nhận khách đã trả theo xác nhận của công ty. Khách không phải thao tác thêm. Chiều ngược lại vẫn cần A3 xác nhận. Việc này không thay cho khách duyệt giá, xác nhận đã nhận dịch vụ hay đánh giá.

Ví dụ gói niêm yết 150.000 đồng và phụ phí đêm 30.000 đồng. Nếu A2 duyệt 180.000 đồng thì hai màn hình thanh toán chỉ hiện 180.000 đồng. Nếu A2 đã duyệt 150.000 đồng, công ty không được cộng thêm 30.000 đồng sau đó.

### Duyệt giá trong UC09

[Sơ đồ tiếp nhận UC09](duyet-gia-cuu-ho.puml) tận dụng [vòng đời đơn](../../src/shared/state/rescue-request-state.ts) hiện có. Tại `b271abe`, A3 nhận đơn là đơn chuyển thẳng sang Accepted và có thể bắt đầu ngay. UC05 chỉ cho phép khách hủy khi Pending. Quy tắc mới giữ hai tình huống chờ dưới cùng trạng thái Pending để khách còn quyền từ chối.

| Tình huống | Hành động | Kết quả |
|---|---|---|
| Pending, chưa báo giá | A3 gửi một tổng giá gồm phụ phí đã thông báo và thời gian dự kiến đến (ETA) | Pending, hiển thị “Chờ khách duyệt giá”. Chưa được bắt đầu. |
| Chờ khách duyệt | A2 đồng ý đúng báo giá còn hiệu lực của đơn | Lưu tổng giá được duyệt, người duyệt và thời điểm. Chuyển Accepted. A3 có thể bắt đầu. |
| Chờ khách duyệt | A2 từ chối giá | Kết thúc đơn theo UC05, Cancelled với lý do không đồng ý giá. Khách có thể tìm đơn vị khác. |
| Chờ khách duyệt | A2 chưa phản hồi | Giữ Pending, không tự duyệt hoặc tự hủy theo thời gian. |
| Chờ khách duyệt | A3 rút đề nghị và nêu lý do | Rejected. Báo giá hết hiệu lực. A2 có thể tìm công ty khác. |
| Pending, chưa báo giá | A3 từ chối kèm lý do hoặc A2 hủy | Rejected nếu A3 từ chối, Cancelled nếu A2 hủy. Không được gửi hoặc duyệt giá cho đơn đã kết thúc. |
| Accepted | A3 bắt đầu di chuyển | InProgress. Kiểm tra lại đơn đã được chính A2 duyệt giá. |
| InProgress | A3 hoàn tất cứu hộ | Completed. Không tự ghi đã thu tiền. |

**Không báo giá lại trên cùng đơn.** Sau khi từ chối giá hoặc rút đề nghị, khách dùng UC14 để tìm và UC03 để gửi yêu cầu mới. Nếu khách đồng ý cùng lúc với yêu cầu hủy hoặc rút, chỉ thao tác hợp lệ đầu tiên được ghi. Trạng thái còn lại phải được tải lại. Không cho duyệt lại báo giá đã hết hiệu lực.

### UC15 – Xác nhận thanh toán cứu hộ

[Sơ đồ thanh toán](xac-nhan-thanh-toan.puml) áp dụng cho đơn Completed đã có giá duyệt. Chỉ chủ đơn A2 và đúng công ty A3 được thao tác trong vai trò của mình. Trạng thái thanh toán tách khỏi trạng thái đơn.

| Trạng thái hiện tại | Sự kiện | Trạng thái tiếp theo |
|---|---|---|
| Chưa có xác nhận | A2 báo đã trả | Chờ công ty xác nhận |
| Chưa có xác nhận | A3 xác nhận đã nhận đủ | Đã thanh toán |
| Chờ công ty xác nhận | A3 xác nhận đã nhận đủ | Đã thanh toán |

Chọn “Chưa” hoặc im lặng giữ nguyên trạng thái. Chỉ cần ba trạng thái trên. Khi đã thanh toán, hai bên cùng thấy kết quả và không cần bấm thêm. Không cần lưu nguồn xác nhận hoặc lịch sử thao tác thanh toán. Khi gửi lặp, đồng thời hoặc phản hồi cũ đến muộn, trạng thái đã thanh toán không được lùi về chờ. Hệ thống không xác minh giao dịch ngân hàng.

### UC04 – Phản hồi sau cứu hộ

Theo [đề bài](../topic.pdf) §4.1 bước 8, A2 có thể chọn “Đã nhận dịch vụ” trong chi tiết đơn Completed của UC04. Đây là phản hồi tùy chọn, không tách UC16. Giữ phản hồi độc lập với thanh toán UC15 và đánh giá UC06. Khi khách chưa phản hồi, đơn vẫn Completed và khách vẫn được đánh giá hoặc xác nhận thanh toán. Không có bước chờ nghiệm thu hoặc giải ngân.

## 5. Truy vết và ca kiểm tra mô hình đích

| Phần cần đối chiếu | Ca đạt | Dấu hiệu sai |
|---|---|---|
| [UC03 và UC14](use-case.md) → UC09 | Giá đề xuất, giá khách duyệt cùng mã đơn. Giá đã duyệt giữ nguyên dù công ty sửa giá gói | Lấy giá gói mới nhất khi thanh toán |
| [Sequence UC09](../report/diagrams/seq-uc09-dieu-phoi.puml) và [thiết kế M3](../design/M3-tuan2-dieu-phoi.md) | Chỉ A2 duyệt giá. Chặn bắt đầu trước khi duyệt, kể cả khi gọi API trực tiếp | A3 tự duyệt, chấp nhận mặc định hoặc bắt đầu sau khi khách từ chối |
| [UC05](use-case.md), UC12 và UC13 | Trong lúc Pending chờ giá, vẫn cho khách hủy và chặn khóa công ty còn đơn mở. Xác định riêng thời điểm A3 phản hồi và A2 duyệt giá | Tính thời gian khách chờ duyệt là thời gian công ty chưa phản hồi |
| [C-02](../report/diagrams/screen-a3.puml) và [S04](../../src/rescue-request/TrackRequestPage.tsx) | A3 xác nhận trước thì cả hai thấy đã thanh toán. A2 báo trước thì còn chờ A3 | Đòi A2 bấm lại, tự suy ra A3 đã thu khi chỉ có A2 báo hoặc dừng cập nhật tiền khi Completed |
| [Máy trạng thái đơn](../report/diagrams/state-rescue-request.puml) và [lớp phân tích](../report/diagrams/class-analysis-tong-the.puml) | Giữ nguyên giá của đơn và trạng thái thanh toán cuối cùng. Hai thứ tự và thao tác đồng thời đều cho kết quả đúng | Thay đổi Completed theo thanh toán, lùi trạng thái hoặc ghi trùng |
| UC04 và UC06 | Phản hồi đã nhận dịch vụ tách khỏi tiền và đánh giá | Tự ghi khách đã nhận dịch vụ hoặc đã đánh giá khi công ty xác nhận tiền |

Hội thoại 02 phụ trách thay đổi ứng dụng, hợp đồng và kiểm thử. Hội thoại 01 cập nhật sơ đồ báo cáo sau khi có hành vi đã kiểm chứng và mốc Git. Khi chuyển dữ liệu cũ, không tự suy diễn rằng khách từng duyệt giá.
