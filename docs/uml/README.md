# Nền kiểm tra sơ đồ IT4490

**Quyết định sau `f12d6b4`.** UC09 đưa đơn sang Chờ thanh toán sau khi xử lý xong. Chỉ khi A3 xác nhận đã nhận đủ tiền ở UC15 thì đơn mới hoàn tất. Mốc `f12d6b4` còn dùng luồng hoàn tất trước thanh toán. Chưa có kết luận duyệt nội dung hay đủ số lượng để nộp. Ưu tiên bài 02 bản `-new`. Đã chốt biên ứng dụng web React và Node.js, S1 là dịch vụ AI ngoài biên do nhóm xây dựng, S2 gộp bản đồ và định vị ở mức tổng quan. Các quan hệ giữa các Use Case, đặc tả chi tiết và quy tắc của những loại sơ đồ khác vẫn đang được thảo luận.

**[Danh mục 15 UC đã chốt](use-case.md)** gồm UC13 quản lý tài khoản người dùng, UC14 tìm dịch vụ cứu hộ phù hợp và UC15 xác nhận thanh toán cứu hộ bên cạnh 12 mã tuần 4. UC08 giữ ba luồng. A3 báo giá và A2 duyệt trong UC09. Bỏ nút “Đã nhận dịch vụ”. UC06 tự chọn sau khi đơn hoàn tất. A0 là actor cha trừu tượng của A2, A3 và A4, dùng chung UC02. A1 độc lập ở UC01.

**Phạm vi bản làm việc** gồm hình tổng quan, vòng đời một đơn và trạng thái thanh toán. Khi có khác biệt, dùng [đặc tả UC09 và UC15](uc09-thanh-toan.md#4-giá-chốt-và-xác-nhận-thanh-toán) và [điều kiện khóa trong UC13](use-case.md#2-đối-chiếu-các-mục-tiêu-hiện-có). Hình báo cáo cũ vẫn có luồng nhận đơn trực tiếp và nhập tiền, cần rà trước khi dùng.

- [Phạm vi theo hai mẫu và hiện trạng từng nhóm hình](pham-vi.md)
- [Danh mục nguồn và các quy tắc cần chốt](quy-tac.md)
- [Biên hệ thống, vai trò A0–A4 và ca thử S1/S2](tac-nhan.md)
- [Bản làm việc của sơ đồ tổng quan 15 UC](tong-quan-use-case.puml). Hình thể hiện liên kết tác nhân và kế thừa A0. Chưa duyệt quan hệ giữa các UC. S2 nối UC14 theo phần ước tính tuyến khi tìm dịch vụ. Các đường ẩn trong nguồn chỉ điều khiển bố cục.
- [Mục tiêu từng UC, nhóm CRUD và cách kiểm tra các quan hệ](use-case.md)
- [Rà soát 13 mục tiêu ban đầu và các quyết định sau rà soát](ra-soat-use-case.md)
- [Bộ tình huống thử UC09](uc09.md)
- [Đặc tả thanh toán](uc09-thanh-toan.md) và [vòng đời đơn UC09 và UC15](duyet-gia-cuu-ho.puml) cùng [ba trạng thái UC15](xac-nhan-thanh-toan.puml). [Sơ đồ cũ tại b271abe](uc09-thanh-toan.puml) dùng để đối chiếu.
- [Kiểm kê và thử dựng bằng Node.js](../../scripts/uml-check.mjs)

## Chạy tại gốc dự án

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

Hai vai trò này thiên về kiến trúc và nghiệm thu phần mềm. Không dùng các yêu cầu riêng về C4, ảnh giao diện hoặc phát hành sản phẩm để chấm UML. Chưa cài agent, chưa thay đổi cấu hình Codex toàn máy. Công cụ dựng hình ở đây là PlantUML.
