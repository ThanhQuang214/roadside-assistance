# Quy tắc để thảo luận

**Đã chốt UC-01, UC-02 và UC-03 cho dự án.** Các nhóm khác là dự thảo. Ưu tiên bản 02 `-new` theo lựa chọn của người dùng. Khi nguồn bất đồng, giữ lại cả hai cách diễn giải và ghi nội dung cần quyết định.

## Căn cứ theo loại câu hỏi

- Sản phẩm cần làm theo [đề bài](../topic.pdf) và quyết định nghiệp vụ đã xác nhận. Phân biệt với hành vi hiện tại qua hợp đồng, mã và kiểm thử tại mốc Git. Nếu lệch, ghi cả hai phía.
- Bài giảng lưu cục bộ trong `docs/1. Slide bài giảng/`. Có 15 PDF, 302 trang PDF. Đã lập danh mục và xem các trang trọng tâm, chưa kiểm tra trực quan từng trang. Một trang có thể có bốn slide. Các ký hiệu dưới đây dùng **tr.** cho trang PDF, **s.** cho số in trên slide.
- Ngữ nghĩa tham chiếu [OMG UML 2.5.1](https://www.omg.org/spec/UML/2.5.1). Đã xác định trang đặc tả, chưa đọc được PDF chính thức do bị chặn. Dùng [IBM về interaction operators](https://www.ibm.com/docs/en/rsas/7.5.0?topic=uml-interaction-operators-in-sequence-diagrams) để kiểm tra cách hiểu `alt` và `opt`. Cú pháp công cụ tra [PlantUML](https://plantuml.com/sequence-diagram). Không gán điều khoản OMG khi chưa xác minh.
- Bảng CRAFT trong `docs/Prompt - BẢNG PROMPT DÙNG NGAY.csv` là nguồn đề xuất cục bộ. Hai [mẫu](pham-vi.md) là ví dụ về phạm vi. Quy ước của AIMS, ví dụ ngân hàng và cách trình bày của nhóm khác cần căn cứ riêng nếu muốn áp dụng cho cứu hộ.

| Mã | PDF trong thư mục slide | Dùng để tra |
|---|---|---|
| UC+ | 02-RequirementModelingWithUC-new.pdf | Actor và biên tr. 3–4, mục tiêu tr. 6–8, quan hệ tr. 9–15, đặc tả tr. 16–22, Activity tr. 21, rà soát tr. 26 |
| UC | 02-RequirementModelingWithUC.pdf | Bản so sánh, quan hệ tr. 6–9, đặc tả tr. 9–15 |
| AD | 03.1-Architectural Design.pdf | BCE tr. 3–7, tương tác tr. 8–10, hợp nhất lớp và rà soát tr. 11–12 |
| DE | 04-Identify Design Elements.pdf | Ánh xạ phân tích sang thiết kế tr. 2, package tr. 3–4, interface tr. 5 |
| IF | 05-Interface Design.pdf | Chuyển màn hình tr. 4–5, đặc tả tr. 6, subsystem tr. 7–16 |
| CD | 06-Class Design.pdf | Quan hệ tr. 9–15, trạng thái tr. 16–18, rà lớp tr. 22 |
| DM | 07-Data Modeling.pdf | Các mức mô hình tr. 2–3, ánh xạ và E-R tr. 6–11 |
| Bổ trợ | 01.1, 01.2, 03.2, 08, 09, 10, 11, 12 | Quy trình, Git, mẫu kiến trúc, test, lập trình, module, coupling/cohesion, nguyên lý thiết kế. Tra sâu khi có câu hỏi tương ứng. |

### Hai phiên bản bài 02

Bản UC+ có 27 trang, bản UC có 19. UC+ tr. 6–8 nêu riêng dấu hiệu phân rã chức năng và CRUD. Bản UC tr. 6–9 đi vào quan hệ, không có phần CRUD riêng tương ứng.

Hai bản thống nhất chiều mũi tên, giới hạn số quan hệ và việc không biểu diễn thứ tự thời gian (UC+ s. 49, 54, 62 và UC s. 30, 31, 33). UC+ s. 49 gạch liên kết trực tiếp giữa khách và ca thanh toán trong ví dụ đặt hàng. S. 58 phân biệt ca có mục tiêu độc lập với hành vi được tách ra chỉ để dùng bên trong ca khác. S. 76–79 minh họa cách ghi điểm gọi, điểm mở rộng và bước tiếp tục. Áp dụng các phép thử này theo quy ước môn học. Trong dự án, UC15 có thể được khởi tạo ở lượt khác sau khi UC09 đã kết thúc xử lý.

Ngay trong UC+, s. 30 giới hạn việc loại bỏ CRUD ở thao tác quản lý dữ liệu không đem lại giá trị riêng, còn s. 31 viết gọn thành bỏ CRUD. Áp dụng cả hai slide để xét giá trị nghiệp vụ và giữ UC08 ở một mục tiêu tổng quan. Mẫu B §3.2.3 phân rã CRUD nên cần xem lại trước khi dùng làm mẫu.

## Rà bảng CRAFT

Có 29 prompt có mã, dòng 31 trống và hai mẫu không mã đặt ở cột D, dòng 32–33 theo số hàng CSV khi mở bảng tính. Các prompt tuần 2–3 ghi chưa thử trên BA chính thức. Cột tình trạng của tuần 4–5 chưa xác nhận kiểm thử với BA hoặc mã nguồn.

| Nhóm | Cách dùng đề xuất | Điểm cần tránh |
|---|---|---|
| W2-00…06 | Trích yêu cầu, actor, mục tiêu, quan hệ, luồng, thuật ngữ và yêu cầu bổ sung | Biến giả định thành yêu cầu, suy actor từ danh từ hoặc từ một tiến trình chạy riêng |
| W3-00…06 | Truy vết từ đặc tả qua trách nhiệm BCE, tương tác, lớp phân tích, duyệt chéo | Áp số lớp cứng, ép quan hệ một bước ứng với đúng một message, buộc mọi UC có cả hai loại hình tương tác |
| W4-01…08 | Ánh xạ thiết kế, phụ thuộc gói, interface và tương tác nội bộ | Tự sinh repository, validator, logger, MVC hay các lớp theo ví dụ ProductManager. DE tr. 2 cho phép tách hoặc gộp |
| W5-01…07 | Dùng W5-04, W5-07 để so chuyển màn hình với sự kiện, quyền và API. W5-06 cho tích hợp | Không buộc phải dùng đủ bốn kiểu chuyển màn hình trên mỗi hình. Wireframe, mockup và dàn trang để riêng |
| D32 | Tham khảo hệ mã và mẫu đặc tả của nhóm | Hai bảng, cách căn hàng và mã S1/S2 cần phân biệt với quy tắc UML |
| D33 | Giữ bảng truy vết, xác định scenario và nguồn cho từng message | Bỏ cách hiểu 1–1 cứng. Tạo bản ghi chưa đủ chứng minh lifeline bắt đầu ở đó. `strictuml` và `autonumber` là tùy chọn trình bày. Bộ hiện tại có đánh số qua `_seq.iuml` |

## Trạng thái quy tắc

**Đã chốt UC-01 về biên và cấu trúc actor, UC-02 về tách mục tiêu và [danh mục 15 UC](use-case.md).** Đã chốt UC-03 cho hình tổng quan. Từ UC-04 là các quy tắc đang thử nghiệm. Khi duyệt, ghi mã, phạm vi, nguồn, điều kiện, ca đạt, ca sai, cách kiểm, ngoại lệ và quyết định. Không quy lỗi ngoài phạm vi của hình.

**Quy ước trình bày của dự án.** Ưu tiên ký pháp quen thuộc trong bài giảng. Chỉ thêm chi tiết khi cần để hiểu đúng hình. Trên [R01](exports/R01-tong-quan.png), giữ tác nhân, biên hệ thống, các UC và quan hệ cần thiết. Mỗi hình elip chỉ ghi mã và tên UC. Kiểm tra cả ảnh xuất để phát hiện ngăn phụ do công cụ tự hiện. Với UC04, giữ mũi tên `«extend»` từ UC05, ghi điểm mở rộng và điều kiện trong [đặc tả](use-case.md#6-điểm-mở-rộng-của-uc04) và phần Definition của UC04 trong Astah. UML cho phép trình bày chi tiết hơn khi cần.

| Mã và phạm vi | Căn cứ | Kiểm tra và ví dụ | Ngoại lệ hoặc câu hỏi |
|---|---|---|---|
| UC-01 · actor | UC+ tr. 3 s. 10–12, tr. 25 s. 102, W2-01, D32, quyết định của người dùng | Tổng quan xét ứng dụng web React và Node.js. Giữ S1 là dịch vụ AI ngoài biên do nhóm xây dựng. S2 là vai trò chung về bản đồ và định vị. | [Tách nguồn S2 khi đặc tả và thiết kế. A2, A3, A4 kế thừa A0. A1 độc lập](tac-nhan.md). |
| UC-02 · mục tiêu | UC+ tr. 5–8 s. 20–31, W2-02, quyết định của người dùng | Chỉ tách UC độc lập khi actor có mục tiêu riêng và kết quả cụ thể, quan sát được, có giá trị nghiệp vụ. Để các bước trung gian trong luồng. | [UC08 có ba luồng. UC13 thuộc A4. Giữ mã UC01–UC12](use-case.md). |
| UC-03 · quan hệ | UC+ tr. 12–15 s. 49–62, tr. 19 s. 76–79, UC tr. 8–9, W2-03 | `include` đi từ ca cơ sở tới ca được gọi. `extend` đi từ ca mở rộng về ca cơ sở. Chỉ rõ điểm gọi hoặc mở rộng, điều kiện nếu có. Generalization đòi hỏi con thay thế được cha. | [UC05 mở rộng UC04](use-case.md#6-điểm-mở-rộng-của-uc04) khi chủ đơn đang xem đơn Pending và yêu cầu hủy. Các cặp khác xem mục 5. |
| UC-04 · đặc tả (dự thảo) | UC+ tr. 16–20 s. 65–75, 82, W2-04 | Nêu mục tiêu, tác nhân, điều kiện, luồng thành công và kết quả. Mỗi nhánh chỉ rõ bước rẽ, điều kiện, xử lý, nơi tiếp tục hoặc kết thúc. Viết theo tương tác nghiệp vụ. | [Ca thử UC09](uc09.md#đặc-tả-thử-nghiệm). Nhánh 3a kết thúc ở Bị từ chối. Nếu sau đó vẫn đi đến bước 5, mô hình sai. |
| BCE-01 · phân tích | AD tr. 3 s. 11–12, tr. 6 s. 21, tr. 7 s. 26, W3-01 | Xét một boundary mỗi cặp actor–UC. Kiểm tra ai giao tiếp, ai điều phối, ai giữ dữ liệu. Bỏ qua boundary để control giao tiếp thẳng với actor ngoài cần xem lại ở mức BCE. | Một control là điểm khởi đầu. UC đơn giản có thể không cần, UC phức tạp có thể cần nhiều. Xét riêng interface thiết kế. |
| SEQ-01 · truy vết | AD tr. 7–8, tr. 12 s. 45, IF tr. 13, W3-03, D33 | Một bước báo giá có thể cần kiểm tra ETA, tổng giá và phản hồi. Chỉ chuyển sang Accepted khi A2 duyệt. Mỗi thông điệp phải giải thích được qua bước hoặc trách nhiệm. | Tách thao tác nội bộ chi tiết khỏi đặc tả của actor. Không yêu cầu số bước bằng số mũi tên. |
| SEQ-02 · nhánh | AD tr. 10 s. 37–39, tr. 12 s. 45, IBM, W3-03/04 | Liệt kê đường đi. Nhận và từ chối cùng một đơn là hai lựa chọn loại trừ. `opt` sau nhận cho phép thực hiện cả hai. | Tách theo scenario hoặc dùng `alt` với phần tiếp theo có điều kiện đúng. So cùng phạm vi khi đối chiếu Communication. |
| CLS-01 · quan hệ | AD tr. 11 s. 41–43, CD tr. 12 s. 45, tr. 15 s. 57, tr. 22, W3-05 | Mỗi liên kết tương tác cần được giải thích ở mô hình lớp. Xét quan hệ lâu dài hay sử dụng tạm thời khi thiết kế. Nhiều lời gọi có thể dùng chung một liên kết. | Không tự gán bội số, hình thoi hoặc một association cho mỗi message. Kiểm tra vòng đời và quyền sở hữu. |
| ACT-01 · quy trình | UC+ tr. 21 s. 84–87 | Đặt hành động vào làn của bên thực hiện. Kiểm tra điều kiện trên từng nhánh và lần theo tới đích. Trên [R02](exports/R02-quy-trinh-cuu-ho.png), hai thứ tự xác nhận cùng đi qua bước công ty xác nhận đủ tiền. | Dùng nút hợp nhất (merge) cho các nhánh loại trừ. Dùng fork/join khi có luồng đồng thời cần tách và đồng bộ. Chờ cả khách và công ty cùng bấm sẽ làm sai UC15. |
| STM-01 · trạng thái | CD tr. 16–18 s. 61–70, [vòng đời đơn](../../src/shared/state/rescue-request-state.ts) | Theo dõi một đối tượng. Kiểm tra điểm đầu từng vùng, trạng thái nguồn, sự kiện và đích. Thêm điều kiện trong ngoặc vuông hoặc hành động sau dấu `/` khi cần. Trên [R20](exports/R20-vong-doi-don.png), hai bước chờ cùng thuộc Pending. | Khi khách báo đã trả, chỉ trạng thái thanh toán đổi trên [R21](exports/R21-UC15.png). Đơn vẫn chờ thanh toán. Chỉ công ty xác nhận đã nhận đủ mới đưa đơn sang Hoàn tất. |

**Chưa bao phủ chi tiết** package, subsystem, interface, ERD, bố cục và tiêu chí in. Dùng CD, DE, IF, DM cùng hợp đồng dự án khi đến từng nhóm. Không dùng bảng này làm bộ kiểm định tự động.
