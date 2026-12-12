# Quy tắc để thảo luận

**Đã chốt UC-01, UC-02, UC-03 và [SEQ-03](#seq-03-thông-điệp-trả-về) cho dự án.** Các quy tắc còn lại là dự thảo. Ưu tiên bản 02 `-new` theo lựa chọn của người dùng. Khi nguồn bất đồng, giữ lại cả hai cách diễn giải và ghi nội dung cần quyết định.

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
| AP | 03.2-Architectural Patterns-edited.pdf | Góc nhìn tr. 8–9, khách–chủ tr. 14, giao diện và máy chủ tr. 22–23, bốn loại hình tr. 32–36 (slide 33–37) |
| DE | 04-Identify Design Elements.pdf | Ánh xạ phân tích sang thiết kế tr. 2, package tr. 3–4, interface tr. 5 |
| IF | 05-Interface Design.pdf | Chuyển màn hình tr. 4–5, đặc tả tr. 6, subsystem tr. 7–16 |
| CD | 06-Class Design.pdf | Quan hệ tr. 9–15, trạng thái tr. 16–18, rà lớp tr. 22 |
| DM | 07-Data Modeling.pdf | Các mức mô hình tr. 2–3, ánh xạ và E-R tr. 6–11 |
| Bổ trợ | 01.1, 01.2, 08, 09, 10, 11, 12 | Quy trình, Git, mẫu kiến trúc, test, lập trình, module, coupling/cohesion, nguyên lý thiết kế. Tra sâu khi có câu hỏi tương ứng. |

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

UC-01 xác định biên và cấu trúc actor, UC-02 xác định cách tách mục tiêu và [danh mục 15 UC](use-case.md). UC-03 áp dụng cho hình tổng quan. SEQ-03 áp dụng cho sơ đồ trình tự phân tích. Khi duyệt, ghi mã, phạm vi, nguồn, điều kiện, ca đạt, ca sai, cách kiểm, ngoại lệ và quyết định. Không quy lỗi ngoài phạm vi của hình.

**Quy ước trình bày của dự án.** Ưu tiên ký pháp quen thuộc trong bài giảng. Chỉ thêm chi tiết khi cần để hiểu đúng hình. Trên [R01](exports/R01-tong-quan.png), giữ tác nhân, biên hệ thống, các UC và quan hệ cần thiết. Mỗi hình elip chỉ ghi mã và tên UC. Kiểm tra cả ảnh xuất để phát hiện ngăn phụ do công cụ tự hiện. Với UC04, giữ mũi tên `«extend»` từ UC05, ghi điểm mở rộng và điều kiện trong [đặc tả](use-case.md#6-điểm-mở-rộng-của-uc04) và phần Definition của UC04 trong Astah. UML cho phép trình bày chi tiết hơn khi cần.

| Mã và phạm vi | Căn cứ | Kiểm tra và ví dụ | Ngoại lệ hoặc câu hỏi |
|---|---|---|---|
| UC-01 · actor | UC+ tr. 3 s. 10–12, tr. 25 s. 102, W2-01, D32, quyết định của người dùng | Tổng quan xét ứng dụng web React và Node.js. Giữ S1 là dịch vụ AI ngoài biên do nhóm xây dựng. S2 là vai trò chung về bản đồ và định vị. | [Tách nguồn S2 khi đặc tả và thiết kế. A2, A3, A4 kế thừa A0. A1 độc lập](tac-nhan.md). |
| UC-02 · mục tiêu | UC+ tr. 5–8 s. 20–31, W2-02, quyết định của người dùng | Chỉ tách UC độc lập khi actor có mục tiêu riêng và kết quả cụ thể, quan sát được, có giá trị nghiệp vụ. Để các bước trung gian trong luồng. | [UC08 có ba luồng. UC13 thuộc A4. Giữ mã UC01–UC12](use-case.md). |
| UC-03 · quan hệ | UC+ tr. 12–15 s. 49–62, tr. 19 s. 76–79, UC tr. 8–9, W2-03 | `include` đi từ ca cơ sở tới ca được gọi. `extend` đi từ ca mở rộng về ca cơ sở. Chỉ rõ điểm gọi hoặc mở rộng, điều kiện nếu có. Generalization đòi hỏi con thay thế được cha. | [UC05 mở rộng UC04](use-case.md#6-điểm-mở-rộng-của-uc04) khi chủ đơn đang xem đơn Pending và yêu cầu hủy. Các cặp khác xem mục 5. |
| UC-04 · đặc tả (dự thảo) | UC+ tr. 16–20 s. 65–75, 82, W2-04 | Nêu mục tiêu, tác nhân, điều kiện, luồng thành công và kết quả. Mỗi nhánh chỉ rõ bước rẽ, điều kiện, xử lý, nơi tiếp tục hoặc kết thúc. Viết theo tương tác nghiệp vụ. | [Ca thử UC09](uc09.md#đặc-tả-thử-nghiệm). Nhánh 3a kết thúc ở Bị từ chối. Nếu sau đó vẫn đi đến bước 5, mô hình sai. |
| BCE-01 · phân tích | AD tr. 3 s. 11–12, tr. 6 s. 21, tr. 7 s. 26, W3-01 | Xét một boundary mỗi cặp actor–UC. Kiểm tra ai giao tiếp, ai điều phối, ai giữ dữ liệu. Bỏ qua boundary để control giao tiếp thẳng với actor ngoài cần xem lại ở mức BCE. | Một control là điểm khởi đầu. UC đơn giản có thể không cần, UC phức tạp có thể cần nhiều. Xét riêng interface thiết kế. |
| SEQ-01 · truy vết | AD tr. 7–8, tr. 12 s. 45, IF tr. 13, W3-03, D33 | Một bước báo giá có thể cần kiểm tra ETA, tổng giá và phản hồi. Chỉ chuyển sang Accepted khi A2 duyệt. Mỗi thông điệp phải giải thích được qua bước hoặc trách nhiệm. | Tách thao tác nội bộ chi tiết khỏi đặc tả của actor. Không yêu cầu số bước bằng số mũi tên. |
| SEQ-02 · nhánh | AD tr. 10 s. 37–39, tr. 12 s. 45, IBM, W3-03/04 | Liệt kê các đường đi, kể cả khi bỏ qua toàn bộ `opt`. Dùng `alt` cho các lựa chọn loại trừ hoặc tách kịch bản. Kiểm tra cả thông điệp sau khung để tránh tiếp tục xử lý đơn đã bị từ chối. | [R06b](exports/R06b-UC09.png) tách khỏi luồng chính. [R07](exports/R07-UC15.png) luôn cần A3 xác nhận đủ tiền dù bỏ qua lượt báo của A2. Khi đối chiếu Communication, chọn cùng kịch bản. |
| [SEQ-03 · trả về](#seq-03-thông-điệp-trả-về) | AD tr. 8 s. 32, tr. 12 s. 45, IF tr. 13–14 s. 50–54, quy ước dự án | Mặc định vẽ phản hồi nét đứt cho từng lời gọi đồng bộ giữa các đường sống. Ghép từng cặp đúng chiều, đúng lần gọi và đúng nhánh. Có thể để trống nhãn trung gian. | Có thể lược phản hồi của lời gọi nội bộ. Với thông điệp bất đồng bộ, theo đúng tương tác thực tế. |
| [CLS-01 · quan hệ](#cls-01-hợp-nhất-lớp-phân-tích) | AD tr. 11 s. 41–43, CD tr. 12 s. 45, tr. 15 s. 57, tr. 22, W3-05 | Mỗi liên kết tương tác cần được giải thích ở mô hình lớp. Xét quan hệ lâu dài hay sử dụng tạm thời khi thiết kế. Nhiều lời gọi có thể dùng chung một liên kết. | Không tự gán bội số, hình thoi hoặc một association cho mỗi message. Kiểm tra vòng đời và quyền sở hữu. |
| [CLS-02 · lớp thiết kế](#cls-02-lớp-thiết-kế-và-giao-diện) | CD tr. 12 s. 45, 48, tr. 15 s. 57–59, IF tr. 7 s. 27–28 | Đối chiếu tham chiếu được giữ, lớp cha và giao diện theo mã triển khai. | Kiểm tra từng đầu nối khi các nhánh dùng chung đoạn đường. Phân biệt thao tác kế thừa và ghi đè. |
| [DM-01 · mô hình quan hệ](#dm-01-mô-hình-quan-hệ-trong-astah-uml) | DM tr. 2–3 s. 5–7, tr. 8–11 s. 29–43, schema và migration | Bảng là thực thể, cột là thuộc tính, khóa ngoại giải thích quan hệ và bội số. Giá, thanh toán và mốc hoàn tất phải nằm trên `rescue_requests` theo schema hiện tại. | Với bản Astah UML 11 đang dùng, R22 dùng Class Diagram chỉnh sửa được với nhãn PK/FK/UQ. Không gọi đây là native ER Diagram hoặc thêm `payment_records`. |
| [PKG-01 · package theo import](#pkg-01-package-theo-import) | DE tr. 3–4 s. 11–16, mã nguồn `src` | Package là nhóm module, mũi tên đi từ package sử dụng đến package được dùng. Chỉ giữ phụ thuộc có import hoặc hợp đồng thiết kế được dẫn rõ. | Không thêm nhãn dài trên mọi đường nối. Với R11, nhãn được chuyển sang phần mô tả để hình đọc được khi thu nhỏ. `docs/contracts` là artifact, không phải module runtime. |
| [ARCH-01 · thành phần](#arch-01-sơ-đồ-thành-phần) | AP tr. 8–9, 14, 22–23, 32–36 | Xác định góc nhìn, ranh giới và bên sử dụng từng dịch vụ. Đối chiếu tên, loại phần tử, chiều phụ thuộc và nguồn thực tế. | R10 mô tả phụ thuộc giữa các thành phần. Khi cần chỉ rõ tiến trình chạy trên máy nào, xét sơ đồ triển khai. |
| ACT-01 · quy trình | UC+ tr. 21 s. 84–87 | Đặt hành động vào làn của bên thực hiện. Kiểm tra điều kiện trên từng nhánh và lần theo tới đích. Trên [R02](exports/R02-quy-trinh-cuu-ho.png), hai thứ tự xác nhận cùng đi qua bước công ty xác nhận đủ tiền. | Dùng nút hợp nhất (merge) cho các nhánh loại trừ. Dùng fork/join khi có luồng đồng thời cần tách và đồng bộ. Chờ cả khách và công ty cùng bấm sẽ làm sai UC15. |
| STM-01 · trạng thái | CD tr. 16–18 s. 61–70, [vòng đời đơn](../../src/shared/state/rescue-request-state.ts) | Theo dõi một đối tượng. Kiểm tra điểm đầu từng vùng, trạng thái nguồn, sự kiện và đích. Thêm điều kiện trong ngoặc vuông hoặc hành động sau dấu `/` khi cần. Trên [R20](exports/R20-vong-doi-don.png), hai bước chờ cùng thuộc Pending. | Khi khách báo đã trả, chỉ trạng thái thanh toán đổi trên [R21](exports/R21-UC15.png). Đơn vẫn chờ thanh toán. Chỉ công ty xác nhận đã nhận đủ mới đưa đơn sang Hoàn tất. |

**Chưa bao phủ chi tiết** subsystem, interface, bố cục và tiêu chí in. Dùng CD, DE, IF, DM cùng hợp đồng dự án khi đến từng nhóm. Không dùng bảng này làm bộ kiểm định tự động.

## SEQ-03 Thông điệp trả về

**Căn cứ và phạm vi.** Lời gọi đồng bộ có thể ngầm trả quyền điều khiển khi kết thúc thực thi. Xem [UML Reference Manual, tr. 124](https://personal.utdallas.edu/~chung/Fujitsu/UML_2.0/Rumbaugh--UML_2.0_Reference_CD.pdf#page=124) và [Sparx Systems, mục Messages](https://sparxsystems.com/resources/tutorials/uml2/sequence-diagram.html). AD s. 32 vẽ đường trả về không nhãn. IF s. 50–54 có ví dụ lược đường về khi mô tả subsystem. [Mẫu A §3.2 và mẫu B §4.1–4.3, §4.6](pham-vi.md#đối-chiếu-hai-mẫu-báo-cáo) thường giữ đường trả về tới giao diện. Dự án chọn cách vẽ tường minh để người đọc theo được kết quả của mỗi lượt thao tác. Khi áp dụng cho môn hoặc dự án khác, kiểm tra lại yêu cầu trình bày ở nơi đó.

**Checklist khi vẽ và sau khi mở lại mô hình**

1. Xác định bên gọi, bên nhận và loại thông điệp. Với lời gọi đồng bộ giữa hai đường sống, vẽ một mũi tên trả về nét đứt từ cuối thanh thực thi của bên nhận về đúng thanh thực thi của bên gọi. Khi gọi lồng nhau, lời gọi trong cùng trả về trước.
2. Giữ nhãn ngắn ở nơi kết quả có ý nghĩa. Entity trả trạng thái hoặc dữ liệu cho Control. Control trả kết quả về Boundary, có thể bỏ nhãn trùng. Boundary cho actor biết kết quả quan sát được. Ví dụ [R06](exports/R06-UC09.png) trả `Pending` sau báo giá và hiển thị “Chờ duyệt giá”. Thiếu đường từ Control về Boundary là lỗi theo quy ước này, dù hình vẫn ghi `Pending`.
3. Lần theo từng nhánh `alt` và cả hai trường hợp có hoặc bỏ qua `opt`. Một phản hồi ở nhánh khác không thể bù cho lời gọi còn thiếu. Khi lời gọi và phản hồi cùng thuộc một nhánh, kiểm tra chúng nằm trọn trong nhánh ấy. Với [R06b](exports/R06b-UC09.png), mỗi nhánh có ba lời gọi và ba phản hồi. Với [R07](exports/R07-UC15.png), bỏ qua lượt A2 vẫn còn đủ cặp gọi và trả về của A3.
4. Kiểm tra độc lập trên mô hình và PNG. Đối chiếu đầu mút, thứ tự và vị trí từng cặp. Chỉ đếm tổng có thể bỏ sót đường trả về nhầm người gọi. Không tự thêm phản hồi cho tín hiệu bất đồng bộ. Lời gọi nội bộ có thể lược mũi tên trả về nếu kết quả đã rõ. Xem [cách tạo phản hồi trong Astah](README.md#tạo-phản-hồi-trong-astah).

## CLS-01 Hợp nhất lớp phân tích

**Cách kiểm thử trên [R09](use-case.md#9-r09-và-các-lớp-phân-tích).** AD slide 26–27 phân bổ trách nhiệm theo giao tiếp, điều phối và dữ liệu. Slide 41–43 chuyển từ tương tác sang trách nhiệm và liên kết, rồi hợp nhất lớp giữa các UC. Slide 44–45 yêu cầu rà lại tên, tính nhất quán, hành vi và cả luồng ngoại lệ.

1. Chọn các kịch bản cần hợp nhất. Ghi rõ phạm vi. Đối chiếu lớp cơ sở của từng đường sống. Dùng lại đúng lớp khi tên và trách nhiệm trùng nhau. Kiểm tra cả định danh trong công cụ để tránh hai lớp trùng tên.
2. Với mỗi cặp đối tượng trao đổi trực tiếp, xác định lớp nhận trách nhiệm và quan hệ giải thích tương tác. Gộp lời gọi lặp, hai chiều và phản hồi giữa cùng hai lớp khi cùng quan hệ. Tác nhân ngoài biên dừng ở lớp biên. Lời gọi nội bộ không tự sinh liên kết mới.
3. Rà ngược từng đường trên hình. Với liên kết chưa có trên trình tự đã chọn, chỉ ra bước ở đặc tả hoặc quan hệ nghiệp vụ làm căn cứ. Ví dụ, phân loại sự cố diễn ra trước lượt gửi ở R03. Kiểm tra riêng điều kiện để một quan hệ tồn tại và số lượng đối tượng được phép tham gia.
4. Mở lại mô hình và xem ảnh ở cỡ chèn. Phân biệt ba vai trò bằng ký hiệu hoặc stereotype, kể cả khi in đơn sắc. Nếu ẩn ngăn thao tác để giữ hình gọn, chỉ rõ nơi tra trách nhiệm. Rà đường cắt chữ, nhãn và các liên kết trùng hoặc đi qua lớp khác.

## CLS-02 Lớp thiết kế và giao diện

**Dự thảo áp dụng cho [R18 và R19](pham-vi.md#r18-và-r19-trong-thiết-kế-lớp).** CD tr. 12 s. 45, 48 và tr. 15 s. 57–59 phân biệt liên kết, chiều truy cập, phụ thuộc và kế thừa. IF tr. 7 s. 27–28 minh họa cách biểu diễn giao diện bằng hình chữ nhật và quan hệ thực thi. Chọn cách này khi cần đọc thao tác của giao diện.

1. Xác định lớp giữ tham chiếu và lớp chỉ dùng tham số trong một lời gọi. Với trường được lưu, xét liên kết có hướng và bội số tại đầu được tham chiếu. Với tham số tạm thời, xét phụ thuộc nếu cần thể hiện. Chỉ thêm hình thoi khi giải thích được quan hệ toàn thể và bộ phận. Ở R18 và R19, nhiều đối tượng có thể dùng chung một trạng thái hoặc chiến lược.
2. Đối chiếu hướng tam giác rỗng với khai báo trong mã. Đường liền đi từ lớp con về lớp cha. Đường đứt đi từ lớp thực thi về giao diện. Ví dụ, PendingState kế thừa BaseState, còn BaseState thực thi RescueState. Ba chiến lược ở R19 cùng thực thi IMatchingStrategy.
3. Đối chiếu thao tác và kiểu dữ liệu ở mức thiết kế. Nếu lược phần lặp trên hình, ghi rõ phạm vi và giữ chữ ký của thao tác được vẽ trong mô hình. Ở R18 và R19, kiểu tham số được ẩn khi xuất. R19 ẩn cả kiểu trả về và kiểu thuộc tính. Trong mô hình, rank nhận và trả về CompanyCandidate[]. Giá trị name ở ba lớp cụ thể giúp đối chiếu với tham số tìm kiếm.
4. Mở lại Astah và kiểm tra loại liên kết, hai đầu, bội số, phương thức và hướng mũi tên trên ảnh. Khi các nhánh chung một đoạn như CD s. 59, kiểm tra từng lớp con vẫn có quan hệ riêng. Thử một luồng hợp lệ và một ngoại lệ để phát hiện gán sai trách nhiệm, chẳng hạn đặt confirmPayment ở CompletedState.

## DM-01 Mô hình quan hệ trong Astah UML

**Phạm vi áp dụng cho R22.** DM tr. 2–3 s. 5–7 giới thiệu E-R gồm thực thể, quan hệ và thuộc tính. DM tr. 8–11 s. 29–43 ánh xạ lớp bền vững sang bảng, thuộc tính sang cột, liên kết sang khóa ngoại và bội số. Đối chiếu trực tiếp với [schema](../contracts/schema.sql) và [migration](../../db/migrations/V1__initial_schema.sql).

1. Tạo riêng hai cơ sở dữ liệu trống từ schema và migration. So sánh tên cột, kiểu, tính bắt buộc, khóa chính, khóa ngoại và các nhóm duy nhất qua `table_info`, `foreign_key_list`, `index_list` và `index_info`. Đối chiếu theo tên sau khi mở lại mô hình. Khi đếm cột, loại thuộc tính do hai đầu Association tạo ra (`getAssociation() != null`).
2. Từ một dòng con, khóa ngoại bắt buộc trỏ tới đúng một dòng cha. Khóa ngoại cho phép NULL trỏ tới `0..1`. Từ cha sang con, kiểm tra khóa ngoại có phải khóa chính hoặc duy nhất riêng lẻ hay không. UNIQUE theo cặp không làm từng cột duy nhất. Ví dụ, một công ty vẫn có thể có nhiều xe.
3. Đối chiếu từng khóa ngoại với một liên kết và bội số ở cả hai đầu. Khi có hai liên kết cùng cặp bảng, ghi tên khóa để phân biệt. R22 phân biệt user_id và approved_by, giữ giá và thanh toán trên rescue_requests. Kiểm tra thêm điều kiện CHECK và quy tắc của ứng dụng trước khi diễn giải.
4. DM slide 41 minh họa sơ đồ E-R. Với bản Astah UML 11 đang dùng, API từ chối tạo mô hình ER. [R22](pham-vi.md#đối-chiếu-r11-và-r22) dùng Class Diagram để biểu diễn mô hình quan hệ bằng bội số UML và nhãn PK, FK, UQ. Khi xuất, kiểm tra đường xuyên bảng, nhãn trùng, tên cột xuống dòng và chữ ở cỡ chèn.

## PKG-01 Package theo import

**Phạm vi áp dụng cho [R11](pham-vi.md#đối-chiếu-r11-và-r22).** DE tr. 3–4 s. 11–16 minh họa cách nhóm lớp và phụ thuộc giữa các gói. Dự án chọn góc nhìn mã nguồn của cả React và Node.js.

1. Dùng phần tử Package trên Class Diagram trong Astah. Mỗi thư mục cấp một trong src ứng với một gói. Hai điểm vào main.tsx và server.ts nằm ngoài sáu gói. Loại các tệp kiểm thử và tài liệu hợp đồng.
2. Đọc khai báo import và export lại giữa các thư mục, gồm cả kiểu dữ liệu. Gộp theo cặp có hướng. Ghi tệp sử dụng và tệp cung cấp trong Definition của Dependency. Hai gói cùng truy cập một bảng chưa đủ để suy ra phụ thuộc.
3. Đối chiếu client là bên sử dụng và supplier là bên cung cấp. Mũi tên nét đứt trỏ về supplier. Khi có phụ thuộc hai chiều, dùng hai mũi tên tách rời và kiểm từng chiều trên PNG. Phân biệt phụ thuộc mã nguồn với luồng gọi khi chạy.
4. Mở lại dự án và đối chiếu từng cặp qua getClient() và getSupplier(). Với API Astah đang dùng, đầu getSource() của hình Dependency trên R11 ứng với supplier. Không suy chiều từ thứ tự tọa độ. Kiểm tra cả đường xuyên gói và mũi tên chạm đúng viền.
5. Đánh giá riêng chất lượng thiết kế theo DE slide 13. Khi thấy hai chiều, truy đến tệp ở mỗi phía, nêu ảnh hưởng tới khả năng thay đổi độc lập và phân biệt chu trình ở mức gói với chu trình ở mức tệp. Giữ cả hai chiều trên sơ đồ hiện trạng nếu có căn cứ.

## ARCH-01 Sơ đồ thành phần

**Dự thảo áp dụng cho [R10](tac-nhan.md#8-r10-và-biên-ứng-dụng-web).** AP s. 14 minh họa mẫu khách–chủ. AP s. 33–37 phân biệt gói, phân hệ, thành phần và triển khai. Chọn hình theo câu hỏi người đọc cần trả lời. Ví dụ, để chỉ ra bên nào dùng dịch vụ tính tuyến, chỉ cần thấy thành phần gọi và thành phần cung cấp.

1. Xác định biên trước khi vẽ. Đối chiếu từng thành phần với trách nhiệm, nơi sử dụng và bằng chứng trong mã. Phân biệt quyền sở hữu sản phẩm với vị trí trong biên. Không suy ra số máy từ số thành phần.
2. Dùng một kiểu ký hiệu nhất quán. AP s. 36 minh họa hai ô có tai ở cạnh trái và đường ghi `«communication»`. [Astah](https://astah.net/wp-content/uploads/2024/09/ReferenceManual-astah-UML_professional.pdf#page=210) có ô Component với biểu tượng ở góc. [IBM minh họa các cách biểu diễn thành phần](https://developer.ibm.com/articles/the-component-diagram/). R10 giữ ký hiệu mặc định của Astah.
3. Chọn đúng quan hệ trước khi chọn nét vẽ. Với [Dependency](https://www.ibm.com/docs/en/rsas/7.5.0?topic=diagrams-dependency-relationships), dùng nét đứt và đầu mũi tên mở từ bên sử dụng (client) tới bên cung cấp (supplier). R10 thể hiện sự phụ thuộc. Để diễn tả thứ tự gọi và phản hồi, xem sơ đồ trình tự.
4. Lưu và mở lại đúng loại **Component Diagram**. Đối chiếu `getClient()`, `getSupplier()` của từng Dependency với đầu mũi tên trên PNG. Không suy chiều phụ thuộc chỉ từ thứ tự các điểm vẽ. Với Astah UML 11, có thể tạo khung bằng **Diagram → Component Diagram** rồi kiểm tra mô hình sau khi thêm các phần tử. Kiểm tra cả tên, vùng chứa và khả năng đọc khi thu nhỏ.
