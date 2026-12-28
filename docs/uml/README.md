# Nền kiểm tra sơ đồ IT4490

**Mốc đối chiếu `c46d90f`.** UC09 đưa đơn sang Chờ thanh toán sau khi xử lý xong. Chỉ khi A3 xác nhận đã nhận đủ tiền ở UC15 thì đơn mới hoàn tất. Luồng này đã triển khai ở `a91f82b`. Chưa có kết luận duyệt nội dung hay đủ số lượng để nộp. Ưu tiên bài 02 bản `-new`. Đã chốt biên ứng dụng web React và Node.js, S1 là dịch vụ AI ngoài biên do nhóm xây dựng, S2 gộp bản đồ và định vị ở mức tổng quan. Đang thử quy tắc đặc tả UC-04 trên UC09.

**[Danh mục 15 UC đã chốt](use-case.md)** gồm UC13 quản lý tài khoản người dùng, UC14 tìm dịch vụ cứu hộ phù hợp và UC15 xác nhận thanh toán cứu hộ bên cạnh 12 mã tuần 4. UC08 giữ ba luồng. A3 báo giá và A2 duyệt trong UC09. Bỏ nút “Đã nhận dịch vụ”. UC06 tự chọn sau khi đơn hoàn tất. A0 là actor cha trừu tượng của A2, A3 và A4, dùng chung UC02. A1 độc lập ở UC01.

**Bản làm việc trong [Astah](astah/roadside-assistance.asta)** gồm [R01 tổng quan](exports/R01-tong-quan.png), [R02 quy trình ba làn](exports/R02-quy-trinh-cuu-ho.png), [R03 và R04 gửi đơn và tìm dịch vụ](use-case.md#7-tìm-dịch-vụ-và-gửi-yêu-cầu), [R05–R07 trình tự phân tích](uc09.md#đối-chiếu-trình-tự-phân-tích), [R08 đánh giá](use-case.md#8-r08-và-quyền-đánh-giá), [R09 lớp phân tích](use-case.md#9-r09-và-các-lớp-phân-tích), [R10 kiến trúc tổng thể](tac-nhan.md#8-r10-và-biên-ứng-dụng-web), [R11 phụ thuộc giữa các gói](exports/R11-package.png), [R18 State và R19 Strategy](pham-vi.md#r18-và-r19-trong-thiết-kế-lớp), [R20 vòng đời đơn](exports/R20-vong-doi-don.png), [R21 trạng thái thanh toán](exports/R21-UC15.png) và [R22 mô hình quan hệ](exports/R22-ERD.png). Khi có khác biệt, dùng [đặc tả UC09 và UC15](uc09-thanh-toan.md#4-giá-chốt-và-xác-nhận-thanh-toán) và [điều kiện khóa trong UC13](use-case.md#2-đối-chiếu-các-mục-tiêu-hiện-có). Hình báo cáo cũ vẫn có luồng nhận đơn trực tiếp và nhập tiền, cần rà trước khi dùng.

- [Phạm vi theo hai mẫu và hiện trạng từng nhóm hình](pham-vi.md)
- [Danh mục nguồn và các quy tắc cần chốt](quy-tac.md)
- [Biên hệ thống, vai trò A0–A4 và ca thử S1/S2](tac-nhan.md)
- [Bản PlantUML đối chiếu tổng quan 15 UC](tong-quan-use-case.puml) và [quy trình ba làn](hoat-dong-cuu-ho.puml). Hình tổng quan thể hiện liên kết tác nhân và kế thừa A0. Quan hệ duy nhất giữa các UC là UC05 `«extend»` UC04 tại điểm “Xem đơn ở trạng thái Pending”. S2 nối UC14 theo phần ước tính tuyến khi tìm dịch vụ. Các đường ẩn trong nguồn chỉ điều khiển bố cục.
- [Mục tiêu từng UC, nhóm CRUD và cách kiểm tra các quan hệ](use-case.md)
- [Rà soát 13 mục tiêu ban đầu và các quyết định sau rà soát](ra-soat-use-case.md)
- [Đặc tả thử nghiệm UC09 và các ca kiểm tra](uc09.md)
- [Trình tự phân tích R05, R06, R06b, R07 và các lớp dùng chung ở R09](uc09.md#đối-chiếu-trình-tự-phân-tích). R06b là hình phụ cho ba nhánh kết thúc sớm của UC09.
- [Đặc tả thanh toán](uc09-thanh-toan.md) và [vòng đời đơn UC09 và UC15](duyet-gia-cuu-ho.puml) cùng [ba trạng thái UC15](xac-nhan-thanh-toan.puml). [Sơ đồ cũ tại b271abe](uc09-thanh-toan.puml) dùng để đối chiếu.
- [Kiểm kê và thử dựng bằng Node.js](../../scripts/uml-check.mjs)

## Vẽ và bàn giao bằng Astah

Khi tạo hoặc sửa sơ đồ, cập nhật [dự án Astah chung](astah/roadside-assistance.asta) và [ảnh xuất](exports/) trong cùng lượt. Mỗi sơ đồ mang mã R trong tên để tìm được ngay khi mở Astah UML. Xem [trạng thái và việc tiếp theo](pham-vi.md#bàn-giao-uml-và-báo-cáo) trước khi chọn hình. Các nguồn PlantUML đã có vẫn dùng để phân tích và đối chiếu.

1. Mở bản mới nhất, kiểm tra thay đổi bằng tay trước khi sửa. Chỉ một người ghi vào file chung tại một thời điểm. Khi tự động hóa, làm trên bản sao và giữ nguyên các hình ngoài phạm vi. Tránh tạo lại cả dự án từ đầu.
2. Dùng các đối tượng và liên kết UML chỉnh sửa được. Nếu phiên bản Astah hoặc API hạn chế một loại hình, nêu rõ phần còn thiếu và thống nhất phương án trước khi duyệt. Ảnh dán vào khung vẽ không đáp ứng yêu cầu kéo thả.
3. Lưu, mở lại, kiểm tra nhãn, đường nối, màu và vị trí. Xuất PNG hoặc SVG từ đúng sơ đồ trong bản đã lưu. Sau khi kéo thả hoặc sửa chữ, xuất lại ảnh. Kiểm tra ở cỡ chèn thật và cập nhật [bảng bàn giao](pham-vi.md#bàn-giao-uml-và-báo-cáo) với mã hình, nguồn, ảnh và tình trạng duyệt. Chỉ đưa file dự án và ảnh cần thiết vào Git, bỏ qua file khóa và bản sao lưu.

### Tạo phản hồi trong Astah

Áp dụng [SEQ-03](quy-tac.md#seq-03-thông-điệp-trả-về) cho sơ đồ trình tự phân tích. Nhấp chuột phải lên **đường gọi** rồi chọn **Create Reply Message**. Làm từ lời gọi trong cùng ra ngoài. Với bước trung gian chỉ chuyển tiếp kết quả, có thể để trống trường Name. Khi đã có đường trả về, tránh ghi lại cùng kết quả trên đường gọi.

Khi dựng [R06b](exports/R06b-UC09.png) trên Astah UML 11, API `createReturnMessage` gặp lỗi trong khung `alt` đã tạo. Lệnh trên giao diện vẫn tạo được phản hồi UML gắn với lời gọi. Lưu và mở lại để kiểm tra từng nhánh. Khi rà qua API, đối chiếu cả liên kết trên hình và thanh thực thi ở hai đầu. Trong bản này, danh sách thông điệp của từng nhánh chỉ liệt kê ba lời gọi, còn danh sách của toàn tương tác chứa cả các phản hồi tạo sau. Dùng vị trí trên hình để đọc thứ tự hiển thị.

### Đặt màu khi vẽ tay trong Astah UML

**Custom IT4490** là bộ màu nền mặc định cho phần tử vẽ mới trong [dự án chung](astah/roadside-assistance.asta). Cấu hình mặc định của ứng dụng thuộc từng tài khoản Windows.

| Muốn làm gì | Thao tác |
|---|---|
| Vẽ một hình riêng hoặc tạo dự án với màu đã chọn | Mở [Custom](astah/IT4490-Custom.asta) hoặc [Eggshell](astah/IT4490-Eggshell.asta) bằng `File → Open`, sau đó `Save As` sang tên mới trước khi vẽ. Cả hai file trống. Cách này giữ nguyên mặc định cá nhân. |
| Đổi mặc định lâu dài cho `File → New` | Lưu và đóng Astah UML, nhấp đúp [Chon-mau.cmd](astah/Chon-mau.cmd) trong File Explorer. Chọn `1` Custom hoặc `2` Eggshell, mở lại Astah. Chọn `0` để thoát mà không thay đổi. |
| Đổi mặc định vẽ mới của dự án cũ | Sau khi chọn bộ màu cá nhân, chọn nút gốc dự án, kiểm tra `Project Setting` và đồng bộ từ thiết lập hệ thống vào dự án. Xem kỹ các mục khác trước khi đồng bộ. Lưu lại file. |
| Tùy chỉnh riêng một vài ô | Dùng `Set Color` trên thanh công cụ. Tắt `Apply to Created Elements` khi muốn trở lại màu mặc định theo loại. |

Hai bộ màu áp dụng theo dự án cho các phần tử tạo sau đó. Các đối tượng đã vẽ giữ nguyên màu. Khi thử trên Astah UML 11, API tạo dự án từ template lấy màu của ứng dụng. Mở trực tiếp hai file trống giữ đúng màu từng file dù ứng dụng đang dùng bộ còn lại.

Bộ chọn chạy trên Windows với Node.js của dự án. Giữ [palette.mjs](astah/palette.mjs) cùng thư mục với file CMD. Trước khi đổi, công cụ sao lưu `%USERPROFILE%\.astah\uml\JudeU.properties` cạnh file gốc với hậu tố thời gian và `.bak`. Công cụ đặt màu nền theo loại, năm vị trí stereotype có sẵn và tắt ghi đè màu nền từ thanh công cụ. Eggshell khôi phục màu nền chuẩn của Astah UML 11 cho các mục này. Không đưa file cấu hình cá nhân hoặc bản sao lưu vào Git.

**Màu theo nghiệp vụ, chữ và đường nối** được đặt riêng trên hình. Ví dụ, khi vẽ tay, chọn các trạng thái chờ, hoàn tất, hủy và đổi màu bằng thanh công cụ. Giữ nhãn rõ ràng để đọc được cả khi in đen trắng.

| Thành phần | HEX gợi ý | RGB |
|---|---|---|
| Use Case | `#EEF6FB` | 238, 246, 251 |
| State, Class, Lifeline | `#EDF5FA` | 237, 245, 250 |
| Package, Partition | `#DCECF4` | 220, 236, 244 |
| Action | `#FFFFFF` | 255, 255, 255 |
| Decision, chờ xử lý | `#FFF3CD` | 255, 243, 205 |
| Hoàn tất | `#DBF4E8` | 219, 244, 232 |
| Hủy, từ chối | `#FCE5E2` | 252, 229, 226 |
| Chữ | `#132E43` | 19, 46, 67 |
| Đường nối | `#244860` | 36, 72, 96 |

Tham khảo [chọn màu và thứ tự ưu tiên](https://astah.net/support/astah-pro/user-guide/diagram-editor/), [thiết lập cá nhân của Astah UML](https://astah.net/support/astah-uml/faqs/), [khả năng chỉnh sửa theo loại sơ đồ](https://astah.net/support/astah-api/) và [xuất ảnh](https://astah.net/support/astah-pro/user-guide/command-line-tools/).

## Kiểm tra kho PlantUML cũ tại gốc dự án

```powershell
node scripts/uml-check.mjs
node scripts/uml-check.mjs --render
```

Lệnh đầu chỉ đọc tên cặp nguồn và PNG, tên đầu ra, chỉ thị `!include` cục bộ và đếm các khối Mermaid. Áp dụng cho cấu trúc phẳng hiện tại, mỗi tệp một hình có tên trùng tên tệp. Lệnh thứ hai cần Java và JAR PlantUML. Nó sao chép các nguồn và include vào một thư mục mới trong thư mục tạm, dựng PNG ở đó, so từng byte với ảnh gốc và in vị trí để xem lại. Không gửi nguồn lên dịch vụ vẽ trực tuyến. Không ghi vào `docs/report`.

Bản thử trên Windows dùng Node 25.2.1, OpenJDK 25.0.3, PlantUML 1.2026.10, UTF-8 và font Arial theo `_style.iuml`. Phiên bản PlantUML lấy từ metadata 22 PNG. Mã SHA-256 trong script đối chiếu với [bản phát hành chính thức](https://github.com/plantuml/plantuml/releases/tag/v1.2026.10). Script kiểm tra JAR trước khi chạy Java. [Hướng dẫn dòng lệnh](https://plantuml.com/command-line) và [phạm vi truy cập tệp](https://plantuml.com/security).

JAR đã lưu ở thư mục tạm trên máy thử. Nếu thiếu, có thể tải lại trong PowerShell. Nếu đã có đúng bản ở nơi khác, đặt `$env:PLANTUML_JAR` tới đường dẫn đó.

```powershell
$jar = Join-Path $env:TEMP 'plantuml-1.2026.10.jar'
if (!(Test-Path -LiteralPath $jar)) {
  Invoke-WebRequest -Uri 'https://github.com/plantuml/plantuml/releases/download/v1.2026.10/plantuml-1.2026.10.jar' -OutFile $jar
}
node scripts/uml-check.mjs --render
```

**Đọc kết quả.** Tại mốc `d49139a`, cả 22 PNG giống từng byte. Mã thoát khác 0 khi thiếu cặp, sai cấu hình, dựng lỗi hoặc có ảnh khác. Nếu ảnh khác, đối chiếu nguồn, include, JAR, Java, font và môi trường trước khi kết luận. Thay đổi có chủ đích cũng làm ảnh khác. Lệnh không thay ảnh, kiểm tra nhánh nghiệp vụ, dựng Mermaid hay kiểm tra cỡ chữ khi in.

## Cách duyệt một hình

1. Chọn UC, kịch bản, phiên bản và mức mô hình. Ghi rõ đang so yêu cầu, phân tích hay thiết kế đã triển khai. Đặt biên hệ thống trước khi chọn actor.
2. Truy vết bước UC → trách nhiệm BCE → thông điệp và điều kiện → lớp hoặc module → hợp đồng, trạng thái và test. Với nhánh lỗi, thử đi tiếp tới thao tác thành công để tìm đường đi sai.
3. Mỗi nhận định ghi nguồn, vị trí, ví dụ đạt và vi phạm, độ chắc chắn, ngoại lệ và hình liên quan. Phân biệt lỗi đã có bằng chứng, điểm chưa rõ và lựa chọn trình bày.
4. Khi thống nhất quy tắc mới tạo skill. Thử UC09 và một sơ đồ lớp với cả ca hợp lệ và ca sai. Sau khi duyệt kết quả mới áp dụng diện rộng. Khi xuất hình, kiểm tra thêm nhãn tiếng Việt, mũi tên, khung, độ dễ đọc ở kích thước đích.

## Vai trò của agency-agents

[Kho dự án](https://github.com/msitarzewski/agency-agents) có hướng dẫn tích hợp Codex. Có thể tham khảo hai cách làm trong cùng quy trình kiểm tra.

- [Software Architect](https://github.com/msitarzewski/agency-agents/blob/main/engineering/engineering-software-architect.md) gợi ý xem lại biên, trách nhiệm, chiều phụ thuộc. Ví dụ kiểm tra lớp giao tiếp AI thuộc Node và dịch vụ S1 Python ở hai phía của biên ứng dụng web.
- [Reality Checker](https://github.com/msitarzewski/agency-agents/blob/main/testing/testing-reality-checker.md) gợi ý yêu cầu bằng chứng và thử đường đi thực tế. Áp dụng bằng cách tìm phản ví dụ như nhận đơn sau khi khách đã hủy.

Hai vai trò này thiên về kiến trúc và nghiệm thu phần mềm. Không dùng các yêu cầu riêng về C4, ảnh giao diện hoặc phát hành sản phẩm để chấm UML. Chưa cài agent, chưa thay đổi cấu hình Codex toàn máy.
