# Mục tiêu và quan hệ Use Case

**Danh mục đã chốt gồm 15 Use Case** của ứng dụng web React và Node.js. Giữ mã UC01–UC12 của tuần 4, bổ sung UC13–15. Xem [biên và tác nhân](tac-nhan.md) và [đặc tả UC09 và UC15](uc09-thanh-toan.md#4-giá-chốt-và-xác-nhận-thanh-toán). Quy tắc UC-03 đã chốt cho [hình tổng quan](tong-quan-use-case.puml). Quan hệ duy nhất giữa các UC là UC05 `«extend»` UC04.

## 1. UC-02 · Phân biệt mục tiêu và thao tác

**Đã chốt.** Chỉ tách một Use Case độc lập khi actor có mục tiêu riêng và nhận được kết quả cụ thể, quan sát được, có ý nghĩa nghiệp vụ. Có kết quả trung gian chưa đủ để tách. Nếu tách ra chỉ lặp lại các bước của cùng một mục tiêu và làm hình khó đọc, giữ ở mức bước hoặc luồng con.

Căn cứ [bài 02 bản ưu tiên](quy-tac.md) tr. 5–8, slide 20–31 và tr. 20, slide 81–82. Đối chiếu W2-02, W2-03, W2-04 với [đề bài](../topic.pdf) §3–4. Tên UC dùng động từ và đối tượng nghiệp vụ. Viết được câu “Ai muốn đạt kết quả gì?” rồi kiểm tra ba điểm.

1. **Giá trị.** Actor quan sát được kết quả nào sau tương tác? Có thể chỉ là thông tin như trạng thái đơn ở UC04.
2. **Phạm vi.** Kịch bản bắt đầu khi nào, kết thúc ra sao? Bước nhập liệu, chuyển màn hình, lệnh SQL và lời gọi API thường nằm bên trong kịch bản.
3. **Mức chi tiết.** Nếu các thao tác cùng phục vụ một mục tiêu, nhóm chúng và mô tả luồng con. Nếu tách, chỉ ra mục tiêu và hậu điều kiện riêng. Không suy ra số UC từ số bảng, nút hoặc endpoint.

**Phép thử khi duyệt.** Nếu dừng ngay sau hành động, actor đã đạt mục tiêu gì? Kết quả có thể là thông tin hữu ích, không nhất thiết phải thay đổi dữ liệu. Nếu chỉ biết tên thao tác mà chưa có căn cứ về mục tiêu, đánh dấu cần làm rõ.

| Hành động | Kết quả | Quyết định ở mức tổng quan |
|---|---|---|
| A2 xem tình trạng đơn | Biết công ty đã nhận đơn chưa và ETA nếu có | UC04 có giá trị độc lập dù chỉ đọc dữ liệu |
| A2 nhập lý do hủy | Lý do đã nhập, đơn vẫn Pending | Bước trong UC05 |
| A2 hủy thành công | Đơn chuyển thành Cancelled, công ty không thể nhận nữa | UC05 có kết quả nghiệp vụ riêng |
| A3 sửa giá một gói | Giá mới được lưu, là một cách duy trì dịch vụ | Giữ trong luồng 3a của UC08 để tránh phân rã CRUD quá chi tiết |
| A4 lọc danh sách theo vai trò | Thu hẹp danh sách để chọn tài khoản | Bước trong UC13 |

Slide 30 giới hạn việc loại bỏ CRUD ở thao tác quản lý dữ liệu thiếu giá trị riêng. Đọc cùng checklist ở slide 31. Khi xét hành vi dùng chung hoặc mở rộng trong đặc tả, kiểm tra thêm mục 4 thay vì áp máy móc phép thử của UC độc lập.

## 2. Đối chiếu các mục tiêu hiện có

| Mã | Vai trò và kết quả quan sát được | Căn cứ, giới hạn |
|---|---|---|
| UC01 | **Đăng ký tài khoản**. A1 có tài khoản cá nhân hoặc tài khoản công ty kèm hồ sơ chờ duyệt | [Đăng ký](../../src/auth/auth.api.ts) dòng 18–48. Hai biến thể, không có tự đăng ký Admin. |
| UC02 | **Đăng nhập**. A0 xác thực thành công và vào đúng khu vực | A2, A3, A4 kế thừa liên kết này. [Phiên đăng nhập](../../src/auth/session.tsx) dòng 77–97. Đăng nhập được khác với được phép điều phối. |
| UC03 | **Gửi yêu cầu cứu hộ**. A2 chọn công ty và gói, xác nhận gửi và nhận mã đơn Pending | [Tạo đơn](../../src/rescue-request/rescue-request.api.ts). S1 hỗ trợ phân loại, S2 hỗ trợ vị trí và tuyến. A2 có thể dùng lại thông tin sự cố từ đơn đã hủy hay bị từ chối của mình. UC14 cung cấp các lựa chọn hiện hành. |
| UC04 | **Theo dõi yêu cầu cứu hộ**. A2 xem trạng thái đơn của mình và tiến độ xác nhận thanh toán | [Theo dõi](../../src/rescue-request/TrackRequestPage.tsx). Có thể xem nhiều lần. Tải lại định kỳ là chi tiết thiết kế. |
| UC05 | **Hủy yêu cầu cứu hộ**. A2 chủ động nêu lý do và xác nhận hủy đơn Pending. Đơn chuyển Cancelled | Có thể hủy trước hoặc sau khi nhận báo giá, miễn là chưa duyệt. Từ chối giá được mô tả riêng tại [UC09, nhánh 4b](uc09.md). |
| UC06 | **Đánh giá chất lượng dịch vụ**. A2 gửi một đánh giá cho đơn đã Completed | [Đánh giá](../../src/feedback-chat/review.api.ts) dòng 42–58. Chỉ chủ đơn, mỗi đơn một lượt. Chỉ mở khi công ty đã xác nhận nhận đủ tiền. Bỏ qua đánh giá vẫn giữ Completed. |
| UC07 | **Trao đổi tin nhắn theo đơn**. A2 và A3 trao đổi theo đúng mã đơn, có thể xem lại lịch sử | [Tin nhắn](../../src/feedback-chat/chat.api.ts) dòng 19–40. Gửi mới chỉ khi đơn còn hoạt động. |
| UC08 | **Quản lý hồ sơ và năng lực cứu hộ**. A3 duy trì thông tin và năng lực cung cấp dịch vụ | [Quản lý công ty](../../src/company-management/company.api.ts). Ba nhóm thao tác độc lập, xem mục 3. |
| UC09 | **Tiếp nhận và xử lý yêu cầu cứu hộ**. A3 báo giá kèm ETA hoặc từ chối kèm lý do. A2 duyệt giá trước khi A3 lên đường. A3 báo đã xử lý xong | [Ca thử chi tiết](uc09.md). Chờ duyệt vẫn Pending. A3 rút đề nghị kèm lý do thì Rejected. Xử lý xong chuyển sang AwaitingPayment với tổng giá đã duyệt. |
| UC10 | **Thẩm định đơn vị cứu hộ**. A4 ra quyết định duyệt hoặc từ chối hồ sơ công ty đang chờ | [Thẩm định](../../src/company-management/admin.api.ts) dòng 16–65. Hai kết quả loại trừ nhau trong cùng lượt. |
| UC11 | **Kiểm duyệt nội dung đánh giá**. A4 quyết định ẩn, hiện lại hoặc xóa đánh giá | [Kiểm duyệt](../../src/company-management/admin.api.ts). Xóa khác ẩn về khả năng khôi phục. |
| UC12 | **Xem thống kê vận hành**. A4 xem số liệu vận hành | [Thống kê](../../src/company-management/admin.api.ts). Đơn chờ thanh toán chưa tính vào số đơn kết thúc. Tỷ lệ hoàn thành khác tỷ lệ phản hồi. |
| UC13 | **Quản lý tài khoản người dùng**. A4 quản lý tài khoản người dùng, tra cứu và thay đổi trạng thái khóa của tài khoản cá nhân hoặc công ty | [AD-04](../../src/company-management/UserManagementPage.tsx) và [API quản trị](../../src/company-management/admin.api.ts). Không cho khóa hoặc mở khóa tài khoản ADMIN. |
| UC14 | **Tìm dịch vụ cứu hộ phù hợp**. A2 biết các lựa chọn theo vị trí, giá, khoảng cách và đánh giá hoặc biết chưa có kết quả | [Tìm kiếm](../../src/matching-ai/matching.api.ts) và [màn hình dùng chung với UC03](../../src/rescue-request/CreateRequestPage.tsx). Không phát sinh đơn. |
| UC15 | **Xác nhận thanh toán cứu hộ**. A2 có thể báo đã trả. Khi A3 xác nhận đã nhận đủ, đơn hoàn tất dù A2 chưa bấm | [Ba trạng thái thanh toán](xac-nhan-thanh-toan.puml). Dùng giá đã duyệt của đơn AwaitingPayment. Ghi Paid và Completed cùng lúc. |

**UC13 – Quản lý tài khoản người dùng** đã chốt theo đề bài §3.4. UC10 quyết định tình trạng thẩm định hồ sơ công ty. UC13 thay đổi quyền truy cập tài khoản. Mở khóa không tự phê duyệt hồ sơ.

- **Khóa công ty.** Khi A4 xác nhận, hệ thống kiểm tra đúng công ty tại thời điểm ghi. Nếu còn bất kỳ đơn Pending (kể cả chờ khách duyệt giá), Accepted, InProgress hoặc AwaitingPayment, hệ thống giữ nguyên tài khoản và đơn, cảnh báo tại AD-04. Đơn Completed, Cancelled hoặc Rejected không cản việc khóa.
- **Mở khóa.** Công ty chỉ xuất hiện lại khi đủ điều kiện ghép nối. Xem [kiểm thử UC13 và UC03](../../src/rescue-request/rescue.test.ts) về hai trường hợp tạo đơn trước và khóa trước.

## 3. Ca thử nhóm CRUD cho UC08

**Đã chốt một UC08 – Quản lý hồ sơ và năng lực cứu hộ** trên sơ đồ tổng quan. Tách ba luồng trong đặc tả và sơ đồ chi tiết. Giữ ký hiệu nhánh như [sequence hiện có](../report/diagrams/seq-uc08-quan-ly-dich-vu.puml) để truy vết. [Hợp đồng §3.5](../contracts/api-contract.md) xác định thao tác được hỗ trợ.

| Nhánh | Mục tiêu của công ty | Điều kiện cần kiểm |
|---|---|---|
| 3a | Duy trì gói, giá và tình trạng cung cấp | Gói đã có đơn không xóa được. Ngừng cung cấp là lựa chọn tiếp theo của A3, tránh tự đổi trạng thái sau lỗi xóa. |
| 3b | Khai báo và cập nhật phương tiện | Kiểm tra biển số trong cùng công ty. Chưa thấy API xóa xe hoặc gán xe cụ thể cho đơn. |
| 3c | Cập nhật hồ sơ, vị trí trạm và bán kính | Dùng S2 khi chọn vị trí trạm. Không bắt buộc gọi dịch vụ định vị khi chỉ sửa số điện thoại. |

Ca đạt là A3 đã duyệt sửa giá một gói rồi kết thúc. Ca sai là sau khi sửa giá luôn bắt sửa xe và hồ sơ. Công ty chưa duyệt được xem hồ sơ của mình, các thao tác thay đổi yêu cầu đã duyệt. Không tự đặt quan hệ `include` giữa ba nhánh. Không coi ba nhánh là ba UC con kế thừa chỉ vì cùng nằm trên một màn hình.

## 4. Khi nào dùng quan hệ

Căn cứ bài 02 bản ưu tiên tr. 9, 12–15, 19–20, slide 36–37, 49–60 và 76–82. Bản [02 trước](quy-tac.md) tr. 8–9, slide 29–33 có cùng hướng mũi tên và nhắc tránh biểu diễn thứ tự. Đối chiếu thêm IBM về [include](https://www.ibm.com/docs/en/dma?topic=diagrams-include-relationships) và [extend](https://www.ibm.com/docs/en/dma?topic=diagrams-extend-relationships).

| Quan hệ | Phép thử | Cách biểu diễn |
|---|---|---|
| Association | Vai trò có gửi hoặc nhận thông tin trong UC không? Chỉ rõ nội dung trao đổi. | Đường liền giữa actor và UC. Có thể bỏ đầu mũi tên. Nếu dùng theo slide 36, thể hiện bên khởi tạo. |
| `«include»` | Bước nào của ca cơ sở gọi hành vi được tách? Khi đi tới điểm đó, hành vi ấy phải thực hiện. Chỉ ra lý do tách như dùng chung hoặc giúp đọc luồng phức tạp. | Nét đứt, đầu mở từ ca cơ sở đến ca được gọi. Đối chiếu điểm gọi trong đặc tả. |
| `«extend»` | Ca cơ sở có nghĩa trọn vẹn khi bỏ phần mở rộng không? Nêu điểm mở rộng trong ca cơ sở, điều kiện nếu có và cách tiếp tục hoặc kết thúc. | Nét đứt, đầu mở từ ca mở rộng về ca cơ sở. |
| Generalization | Con có thể thay thế cha trong cùng ngữ cảnh và giữ ý nghĩa chung không? Chỉ ra phần kế thừa và phần chuyên biệt. | Nét liền, tam giác rỗng hướng từ con về cha. Xét riêng actor với actor và UC với UC. |

## 5. Những mối nối dễ suy diễn sai

| Cặp cần xét | Quyết định cho hình tổng quan | Căn cứ |
|---|---|---|
| UC01 và UC02 | Hai mục tiêu riêng, ghi tự đăng nhập sau đăng ký trong luồng thành công UC01 | [Đăng ký](../../src/auth/RegisterPage.tsx) dùng lại dữ liệu đã nhập để tạo phiên. [UC02](../design/M2-tuan1-xac-thuc.md) §2.2 có lượt tương tác riêng khi A0 nhập thông tin đăng nhập. |
| UC03–UC15 với UC02 | Ghi tiền điều kiện có phiên phù hợp | Một phiên có thể dùng cho nhiều UC. Kiểm tra phiên không đồng nghĩa lặp lại đối thoại đăng nhập. |
| UC03 và UC14 | Giữ hai mục tiêu, tham chiếu kết quả tìm kiếm khi chọn gói | [UC14](../../src/matching-ai/matching.api.ts) trả các lựa chọn hoặc kết quả rỗng. A2 có thể dừng tại đó. [UC03](../../src/rescue-request/rescue-request.api.ts) chỉ thành công sau khi A2 chọn gói, xác nhận gửi và nhận mã đơn. |
| UC03 và UC04 | Ghi hậu điều kiện đã tạo đơn, UC04 có thể xem lại đơn | Chuyển trang sau khi gửi thuộc sơ đồ chuyển màn hình. Không suy ra `include` từ lệnh điều hướng. |
| UC05 và UC04 | UC05 `«extend»` UC04 | Điểm mở rộng “Xem đơn ở trạng thái Pending”. Chỉ thực hiện UC05 khi A2 yêu cầu hủy. Xem mục 6. |
| UC06 và UC15 | Completed là tiền điều kiện của UC06 | A3 xác nhận đã nhận đủ thì đơn hoàn tất. A2 đánh giá sau hoặc bỏ qua. |
| UC07 với UC04 hoặc UC09 | Nối A2 và A3 với UC07 | Vị trí khung chat không xác định điểm mở rộng. Hai bên có thể xem lịch sử khi không còn quyền gửi. |
| UC09 và UC05 | Thể hiện trên [vòng đời đơn](duyet-gia-cuu-ho.puml) | A2 hủy từ cả hai bước Pending. Từ chối giá cũng kết thúc ở Cancelled. A3 từ chối hoặc rút báo giá dẫn đến Rejected. |
| UC05 và UC14 | Ghi lựa chọn tìm lại sau khi kết thúc đơn | Hủy thành công đã đạt mục tiêu UC05. Khách cũng có thể tìm lại sau khi công ty từ chối, không cần thực hiện UC05. |
| UC09 và UC15 | AwaitingPayment và giá đã duyệt là tiền điều kiện UC15 | UC09 kết thúc xử lý tại hiện trường. UC15 có thể diễn ra sau, chỉ xác nhận nhận đủ mới kết thúc đơn. |
| UC13 với UC09 và UC15 | Ghi điều kiện khóa trong UC13 | Hệ thống kiểm tra đơn đang hoạt động khi A4 yêu cầu khóa. A4 không tham gia xử lý cứu hộ. |

**Cách kiểm định.** Không yêu cầu có đủ cả ba kiểu quan hệ giữa các UC. Nếu tác giả đưa ra điểm gọi, điểm mở rộng hoặc bằng chứng kế thừa phù hợp, đánh giá lại trên đặc tả đó. Khi thiếu đặc tả, ghi “chưa đủ căn cứ” và nêu phần còn thiếu. Dùng ví dụ đặt hàng ở slide 49 và 54 để thử chiều mũi tên, không mang nghiệp vụ đặt hàng vào dự án.

## 6. Điểm mở rộng của UC04

**UC04 · Theo dõi yêu cầu cứu hộ.** A2 đã đăng nhập và chọn một đơn của mình. Hệ thống cung cấp trạng thái hiện tại và thông tin xử lý. A2 có thể tiếp tục theo dõi hoặc kết thúc lượt xem. Mục tiêu theo dõi đã đạt ngay cả khi A2 không yêu cầu hủy.

**Điểm mở rộng “Xem đơn ở trạng thái Pending”.** Sau khi hệ thống cung cấp trạng thái, nếu đơn còn chờ công ty phản hồi hoặc chờ khách duyệt giá và A2 yêu cầu hủy, thực hiện UC05. Đơn Chờ thanh toán (AwaitingPayment) không thỏa điều kiện này.

Trên R01, ô UC04 chỉ hiện mã và tên. Giữ mũi tên UC05 `«extend»` UC04. Khi cần tra cứu trong Astah, xem phần `Definition` của UC04 và của quan hệ mở rộng.

| Nhánh UC05 | Kết quả khi trở về UC04 |
|---|---|
| A2 nêu lý do và xác nhận hủy. Hệ thống kiểm tra quyền và đơn vẫn Pending. | Ghi lý do, hiển thị Đã hủy (Cancelled). Kết thúc theo dõi tiến độ. |
| A2 đổi ý trước khi xác nhận. | Giữ nguyên đơn, tiếp tục theo dõi. |
| Lý do chưa hợp lệ. | Cho sửa trong UC05 hoặc bỏ qua và quay lại UC04. |
| Trước khi ghi, đơn đã được duyệt giá hoặc công ty đã rút báo giá. | Từ chối thao tác hủy và cập nhật trạng thái thực tế. Không ghi đè kết quả đã có. |

**Phân biệt với UC09.** A2 từ chối giá cũng làm đơn chuyển Cancelled với lý do “Không đồng ý giá”. Đây là nhánh 4b của [đặc tả UC09](uc09.md). Cùng kết quả với hủy chủ động chưa đủ để thêm một đường `«extend»` nữa.

Đối chiếu [theo dõi và hủy](../../src/rescue-request/TrackRequestPage.tsx), [quyền hủy theo trạng thái](../../src/shared/state/rescue-request-state.ts) và [ca thử UC05, UC09](../../src/rescue-request/rescue.test.ts). Kiểm tra chiều mũi tên hướng về UC04, điểm mở rộng thuộc UC04 và liên kết A2 với cả hai UC.

## 7. Tìm dịch vụ và gửi yêu cầu

Đọc [R04 · UC14](exports/R04-UC14.png) trước [R03 · UC03](exports/R03-UC03.png) theo thứ tự thao tác của A2. Khách có thể xem các lựa chọn rồi dừng. Chỉ khi khách chọn một cặp công ty và gói, xác nhận gửi và hệ thống ghi thành công thì mới có mã đơn. Hai hình dùng chung [biểu mẫu S02–S03](../../src/rescue-request/CreateRequestPage.tsx).

**Trước khi tìm.** UC03 tiếp nhận vị trí và mô tả sự cố. S1 phân loại mô tả để ứng dụng gợi ý loại dịch vụ. Nếu S1 lỗi hoặc kết quả chưa có gợi ý, A2 tự chọn loại. Khi tìm lại từ đơn đã hủy hoặc bị từ chối của mình, A2 có thể dùng lại thông tin sự cố. R04 bắt đầu khi đã có vị trí và loại dịch vụ. R03 chỉ mô tả lượt gửi, không gọi lại S1. Xem [phân biệt nguồn AI, định vị và tính tuyến](tac-nhan.md).

| Điểm trên hình | Điều kiện và kết quả cần đối chiếu |
|---|---|
| R04 · `findOffers`, `filterByRadius` | Mỗi ứng viên là một cặp công ty và gói. Công ty đã duyệt, tài khoản mở, gói đang bật và đúng loại. Khoảng cách đường chim bay từ trạm đến sự cố phải nằm trong cả bán kính phục vụ và bán kính tìm kiếm. |
| R04 · `opt` và `rank` | Khi có ứng viên, ước tính quãng đường và thời gian đến (ETA) trước khi xếp hạng. Nếu không có, bỏ qua tra tuyến, xếp hạng danh sách rỗng và báo không có đơn vị phù hợp. A2 có thể tăng bán kính tìm kiếm. Hệ thống không tự chọn công ty. |
| R03 · `check(choice, site)` | Máy chủ nhận mã công ty, mã gói và dữ liệu sự cố. Xác định A2 từ phiên. Kiểm tra gói thuộc công ty, còn khả dụng và vị trí nằm trong vùng phục vụ. Bán kính tìm kiếm chỉ dùng ở R04. Nếu sai, bỏ qua cả khung ngoài. |
| R03 · `recheck(offer, site)` | Sau khi chờ tính tuyến, máy chủ kiểm tra lại tài khoản A2 và điều kiện cung cấp dịch vụ trong giao dịch ghi. Đối chiếu tọa độ trạm, giá và loại dịch vụ với lần đọc đầu của máy chủ trong cùng lượt gửi. Nếu gói mất hiệu lực hoặc dữ liệu trên thay đổi, bỏ qua khung tạo đơn. |
| R03 · kết quả | Lỗi về gói ở một trong hai lần kiểm tra khiến giao diện bỏ lựa chọn, giữ dữ liệu sự cố và tải lại danh sách. Khi thành công, hệ thống lưu đơn Pending cùng phân loại, trả mã đơn và mở S04. Giá lưu lúc này là ước tính. Giá thanh toán chỉ chốt khi A2 duyệt báo giá ở [UC09](uc09.md). |

**Giới hạn hình.** S2 trong hai hình là nguồn tính tuyến OSRM khi có kết nối. Dữ liệu tuyến gồm quãng đường và thời gian lái. Ứng dụng tính ETA cho R04 và chỉ lấy quãng đường khi tạo đơn ở R03. Xem [ước tính dự phòng](../../src/matching-ai/maps-subsystem.ts) khi thiếu tuyến hoặc chạy ngoại tuyến. R03 giả định tài khoản hợp lệ và dữ liệu biểu mẫu đúng. Hai lần kiểm tra khi gửi không đảm bảo giá niêm yết giữ nguyên từ lúc hiển thị danh sách.

**Đối chiếu R09.** `RescueRequestForm` giao tiếp với A2, `MapsBoundary` giao tiếp với S2. `MatchingController` điều phối [tìm và lọc](../../src/matching-ai/matching.api.ts). Hai lời gọi nội bộ biểu diễn lọc và xếp hạng ở mức phân tích. R19 đi sâu vào [CompanyMatcher và các chiến lược](../../src/shared/strategy/matching-strategy.ts). `RescueService` cung cấp thông tin gói cùng công ty liên kết (`RescueCompany`). [Tạo đơn](../../src/rescue-request/rescue-request.api.ts) dùng chung `RescueRequestController` và `RescueRequest` với [R05](uc09.md#các-lớp-cần-đối-chiếu-khi-dựng-r09). Xét thêm `IncidentClassification` khi mô tả dữ liệu đi cùng đơn.

Kiểm tra các nhánh bằng [tìm ứng viên](../../src/matching-ai/matching.test.ts), [xếp hạng và danh sách rỗng](../../src/shared/strategy/matching-strategy.test.ts), [gói thay đổi khi chờ bản đồ](../../src/rescue-request/rescue.test.ts) và [giao diện](../../src/rescue-request/ui-flow.ui.test.tsx).

## 8. R08 và quyền đánh giá

[R08 · UC06](exports/R08-UC06.png) bắt đầu khi chủ đơn A2 gửi đánh giá hợp lệ trên S04. [Màn hình chi tiết](../../src/rescue-request/TrackRequestPage.tsx) đã tải đơn ở UC04 và chỉ mở [ReviewForm](../../src/feedback-chat/reviews.tsx) khi đơn Completed và chưa đánh giá. Bỏ qua bước này vẫn giữ Completed. A2 chọn 1–5 sao, có thể kèm nhận xét tối đa 500 ký tự. Biểu mẫu chặn dữ liệu sai trước khi gửi.

| Khi máy chủ nhận yêu cầu | Kết quả |
|---|---|
| Đúng chủ đơn, đã hoàn tất, chưa đánh giá | Lưu đánh giá và tính lại điểm trung bình, số lượt đánh giá đang hiển thị của công ty trong cùng giao dịch. S04 báo thành công và tải lại đơn. |
| Đơn chưa hoàn tất, kể cả khi khách đã báo trả tiền | `canReview()` trả về sai. Bỏ qua khung `opt`, trả lỗi, giữ nguyên điểm. |
| Đã gửi trước đó, kể cả khi quản trị viên đã ẩn hoặc xóa nội dung | Thông tin đơn có `reviewed = true`. Bỏ qua khung `opt`, từ chối gửi lại. Xóa nội dung vẫn giữ dấu đã đánh giá theo mã đơn. |

[Máy chủ](../../src/feedback-chat/review.api.ts) kiểm tra quyền trên đơn theo phiên. Người khác không đọc được đơn để thực hiện tiếp. Phân biệt [điều kiện về trạng thái](../../src/shared/state/rescue-request-state.ts) với [dấu đã đánh giá](../../src/rescue-request/rescue-store.ts). Xem [xử lý khi kiểm duyệt](../../src/company-management/admin.api.ts) và [ca xóa rồi gửi lại](../../src/feedback-chat/feedback.test.ts).

## 9. R09 và các lớp phân tích

[R09](exports/R09-lop-phan-tich.png) tổng hợp nghiệp vụ từ tìm dịch vụ đến đánh giá trong R03–R08, gồm cả R06b và bước chuẩn bị UC03. Phạm vi gồm UC03, UC04, UC05, UC06, UC09, UC14 và UC15. Các chức năng quản trị, trò chuyện, đăng nhập và quản lý danh mục nằm ngoài hình này. Mở từng lớp trong [Astah](astah/roadside-assistance.asta) để xem trách nhiệm ở mục **Definition**.

| Trình tự | Boundary | Control | Entity trao đổi trực tiếp với Control |
|---|---|---|---|
| R04 · tìm dịch vụ | RescueRequestForm, MapsBoundary | MatchingController | RescueService |
| R03 · gửi yêu cầu | RescueRequestForm, MapsBoundary | RescueRequestController | RescueService, RescueRequest |
| R05 · xem và hủy | RescueDetailView | RescueRequestController | RescueRequest |
| R06, R06b · xử lý và phản hồi giá | RescueDispatchView, RescueDetailView | RescueDispatchController | RescueRequest |
| R07 · xác nhận thanh toán | RescueDispatchView, RescueDetailView | PaymentController | RescueRequest |
| R08 · đánh giá | ReviewForm | ReviewController | RescueRequest, Review, RescueCompany |

**Cách đọc 25 liên kết.** Bảy hình trình tự có 18 cặp lớp trao đổi trực tiếp sau khi gộp các lượt lặp. Bước gợi ý trước khi tìm bổ sung một liên kết giữa MatchingController và AIServiceBoundary theo [phân loại qua S1](../../src/matching-ai/matching.api.ts). S1 hỗ trợ UC03. Dùng chung bộ điều khiển không buộc UC14 gọi lại S1.

Sáu liên kết giữa các thực thể mô tả [các quan hệ nghiệp vụ](../contracts/schema.sql). Mỗi gói thuộc một công ty. Đơn gắn với công ty, gói đã chọn và kết quả phân loại sự cố. Mỗi đánh giá gắn với một đơn và công ty thực hiện. Một đơn có tối đa một đánh giá, kể cả khi nội dung đã bị xóa và chỉ còn dấu đã gửi. R09 dùng đường liên kết đơn như ví dụ hợp nhất ở slide 43. Chiều gọi xem trên trình tự, bội số dữ liệu đối chiếu khi dựng R22.

**Từ phân tích sang thiết kế.** Cả R05 và R06 đều đọc đơn. Hai bộ điều khiển dùng chung [thao tác đọc chi tiết](../../src/rescue-request/rescue-store.ts) theo quyền của người xem. R05 phục vụ theo dõi và hủy, R06 phục vụ điều phối và phản hồi báo giá. [RescueDispatchController và PaymentController](uc09.md#các-lớp-cần-đối-chiếu-khi-dựng-r09) có trách nhiệm khác nhau dù cùng một router. Giá ước tính, báo giá của A3, quyết định duyệt của A2 và trạng thái thanh toán thuộc cùng RescueRequest. Bỏ thao tác nhận đơn trực tiếp và lớp PaymentRecord của [hình cũ](../report/diagrams/class-analysis-tong-the.puml). Khi dựng R17–R19, tách phần chuyển trạng thái và chiến lược xếp hạng theo mã triển khai.
