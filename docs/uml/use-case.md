# Mục tiêu và quan hệ Use Case

**Phạm vi đã chốt** gồm 13 Use Case của ứng dụng web React và Node.js. Giữ mã UC01–UC12 theo Hình 1 tuần 4 và bổ sung UC13 cho A4. Mã nguồn đối chiếu tại `d49139a`. Xem [biên hệ thống và tác nhân](tac-nhan.md). Quy tắc UC-02 áp dụng cho việc tách mục tiêu trên sơ đồ tổng quan. Các quan hệ giữa Use Case ở mục 4–5 vẫn là dự thảo UC-03.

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
| UC01 | A1 có tài khoản cá nhân hoặc tài khoản công ty kèm hồ sơ chờ duyệt | [Đăng ký](../../src/auth/auth.api.ts) dòng 18–48. Hai biến thể, không có tự đăng ký Admin. |
| UC02 | A0 xác thực thành công và vào đúng khu vực | A2, A3, A4 kế thừa liên kết này. [Phiên đăng nhập](../../src/auth/session.tsx) dòng 77–97. Đăng nhập được khác với được phép điều phối. |
| UC03 | A2 chọn công ty và gói, gửi yêu cầu và nhận mã đơn Pending | [Tạo đơn](../../src/rescue-request/rescue-request.api.ts) dòng 19–61. S1 phân loại, S2 hỗ trợ vị trí và tuyến. Hiển thị danh sách gợi ý chưa hoàn thành mục tiêu. |
| UC04 | A2 biết tình trạng hiện tại của đơn mình đã gửi | [Theo dõi](../../src/rescue-request/TrackRequestPage.tsx). Có thể xem nhiều lần. Tải lại định kỳ là chi tiết thiết kế. |
| UC05 | A2 hủy thành công đơn của mình khi còn Pending | [Vòng đời](../../src/shared/state/rescue-request-state.ts) dòng 79–97. Khác việc A3 từ chối trong UC09. |
| UC06 | A2 gửi một đánh giá cho đơn đã Completed | [Đánh giá](../../src/feedback-chat/review.api.ts) dòng 42–58. Chỉ chủ đơn, mỗi đơn một lượt. |
| UC07 | A2 và A3 trao đổi theo đúng mã đơn, có thể xem lại lịch sử | [Tin nhắn](../../src/feedback-chat/chat.api.ts) dòng 19–40. Gửi mới chỉ khi đơn còn hoạt động. |
| UC08 | A3 duy trì thông tin và năng lực cung cấp dịch vụ | [Quản lý công ty](../../src/company-management/company.api.ts). Ba nhóm thao tác độc lập, xem mục 3. |
| UC09 | A3 quyết định tiếp nhận hoặc từ chối, theo dõi xử lý đơn đã nhận và ghi nhận thanh toán | [Ca thử chi tiết](uc09.md). Từ chối kết thúc nhánh. Có thể ghi thanh toán sau khi hoàn tất. |
| UC10 | A4 ra quyết định duyệt hoặc từ chối hồ sơ công ty đang chờ | [Thẩm định](../../src/company-management/admin.api.ts) dòng 16–65. Hai kết quả loại trừ nhau trong cùng lượt. |
| UC11 | A4 quyết định ẩn, hiện lại hoặc xóa đánh giá | [Kiểm duyệt](../../src/company-management/admin.api.ts) từ dòng 136. Xóa khác ẩn về khả năng khôi phục. |
| UC12 | A4 xem số liệu vận hành | [Thống kê](../../src/company-management/admin.api.ts) dòng 105–135. Tỷ lệ hoàn thành khác tỷ lệ phản hồi nêu trong đề bài. |
| UC13 | A4 quản lý tài khoản người dùng, tra cứu và thay đổi trạng thái khóa của tài khoản cá nhân hoặc công ty | [AD-04](../../src/company-management/UserManagementPage.tsx) và [API quản trị](../../src/company-management/admin.api.ts) dòng 69–103. Không cho khóa hoặc mở khóa tài khoản ADMIN. |

**UC13 – Quản lý tài khoản người dùng** đã chốt theo đề bài §3.4. UC10 quyết định tình trạng thẩm định hồ sơ công ty. UC13 thay đổi quyền truy cập tài khoản. Mở khóa không tự phê duyệt hồ sơ.

- Hiện trạng tại `d49139a` gồm tra cứu bằng `GET /api/admin/users`, khóa hoặc mở khóa bằng `PATCH /api/admin/users/:id`. Giao diện yêu cầu xác nhận khi khóa. [Kiểm tra phiên](../../src/auth/auth-middleware.ts) chặn cả phiên đã cấp khi tài khoản bị khóa.
- Nghiệp vụ đã chốt, chưa triển khai tại mốc này. Nếu công ty còn đơn Pending, Accepted hoặc InProgress thì cảnh báo A4 và từ chối khóa. Không tự hủy, từ chối hay chuyển đơn. Khi mở khóa, công ty chỉ xuất hiện lại nếu đủ điều kiện ghép nối.

## 3. Ca thử nhóm CRUD cho UC08

**Đã chốt một UC08 – Quản lý thông tin và dịch vụ cứu hộ** trên sơ đồ tổng quan. Tách ba luồng trong đặc tả và sơ đồ chi tiết. Giữ ký hiệu nhánh như [sequence hiện có](../report/diagrams/seq-uc08-quan-ly-dich-vu.puml) để truy vết. [Hợp đồng §3.5](../contracts/api-contract.md) xác định thao tác được hỗ trợ.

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

| Cặp cần xét | Đề xuất cho hình tổng quan | Lý do hoặc điều kiện để xem lại |
|---|---|---|
| UC01 và UC02 | Hai mục tiêu riêng, ghi tự đăng nhập sau đăng ký trong luồng thành công UC01 | [RegisterPage](../../src/auth/RegisterPage.tsx) dòng 60–62 dùng lại thông tin đã nhập. [Đặc tả hiện tại](../design/M2-tuan1-xac-thuc.md) §2.2 lại bắt đầu bằng actor nhập thông tin. Chỉ xem xét `include` nếu thống nhất chính xác hành vi dùng chung. |
| UC03–UC13 với UC02 | Ghi tiền điều kiện có phiên phù hợp | Một phiên có thể dùng cho nhiều UC. Kiểm tra phiên không đồng nghĩa lặp lại đối thoại đăng nhập. |
| UC03 và UC04 | Ghi hậu điều kiện đã tạo đơn, UC04 có thể xem lại đơn | Chuyển trang sau khi gửi thuộc sơ đồ chuyển màn hình. Không suy ra `include` từ lệnh điều hướng. |
| UC05 và UC04 | Giữ UC05 độc lập ở tổng quan | Nếu đặc tả UC04 xác định điểm mở rộng khi đang xem đơn Pending và A2 yêu cầu hủy, có thể cân nhắc UC05 `«extend»` UC04. Việc đặt nút hủy ở trang theo dõi chưa đủ. |
| UC06 và UC09 | Ràng buộc bằng trạng thái Completed | A3 hoàn tất cứu hộ mà A2 chưa cần đánh giá. A2 có thể đánh giá sau. Hai lượt không phải phần bắt buộc của nhau. |
| UC07 với UC04 hoặc UC09 | Nối A2 và A3 với UC07 | Vị trí khung chat không xác định điểm mở rộng. Hai bên có thể xem lịch sử khi không còn quyền gửi. |
| UC09 và UC05 | Hai UC riêng với các điều kiện trạng thái | Nhận đơn và khách hủy cạnh tranh trên Pending. Ràng buộc này thuộc máy trạng thái và đặc tả nhánh. |

**Cách kiểm định.** Không yêu cầu có đủ cả ba kiểu quan hệ giữa các UC. Nếu tác giả đưa ra điểm gọi, điểm mở rộng hoặc bằng chứng kế thừa phù hợp, đánh giá lại trên đặc tả đó. Khi thiếu đặc tả, ghi “chưa đủ căn cứ” và nêu phần còn thiếu. Dùng ví dụ đặt hàng ở slide 49 và 54 để thử chiều mũi tên, không mang nghiệp vụ đặt hàng vào dự án.
