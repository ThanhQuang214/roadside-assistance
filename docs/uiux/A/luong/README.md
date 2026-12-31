# ResQRoad · User Flow và Task Flow

Mở [index.html](index.html) trên máy để chọn sơ đồ, hoặc mở [ảnh tổng hợp](anh/00-Tong-quan.png). Tải cả thư mục khi dùng ngoại tuyến. Trong trình xem, nhấp đúp hoặc cuộn để phóng to, kéo để xem chi tiết, bấm ← → để chuyển hình, 0 để vừa màn hình, F để bật hoặc tắt toàn màn hình. Esc thoát chế độ toàn màn hình hoặc trở về danh sách.

## Trình bày trên Figma

Mở [lưới 10 sơ đồ](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-2). Cột trái là User Flow, cột phải là Task Flow liên quan. Chọn một khung rồi nhấn **Shift + 2** để xem riêng, **Shift + 1** để xem toàn bộ. Giữ phím cách và kéo để di chuyển góc nhìn. Các khối, chữ và mũi tên có thể chỉnh sửa. Màn hình điện thoại dùng PNG của nhóm. Nếu thiếu quyền xem, dùng bản ngoại tuyến.

- Bắt đầu ở [U01](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-3) để giới thiệu toàn cảnh. Đối chiếu với [T01](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-353) kết thúc ngay khi có mã đơn.
- Khi cần phân tích một quyết định, mở [U05](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-517) và [T03](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-439). Người lái đã thấy 160.000 đ, nay phải cân nhắc thêm 30.000 đ. “Quay lại” giữ đơn chờ duyệt. “Đồng ý giá” mới chuyển sang đã tiếp nhận.
- Mở U02 từ danh sách khi cần giải thích việc đặt lại ghim.

## Phạm vi

Đề không ấn định số hình. Đối chiếu bảy yêu cầu trong [phạm vi MVP](../P3-P4-MVP-LUONG.md) với bốn tác vụ thử và một kiểm tra chức năng. U02/T02 thể hiện R1, U04/T05 thể hiện R2, U04/T01 thể hiện R3–R4, U05/T03 thể hiện R5, U03/T04 thể hiện R6–R7. U01 nối các bước trong cùng một đơn. Mười hình là các góc nhìn của luồng khách gọi cứu hộ xe máy, không đại diện cho mười chức năng độc lập hay toàn bộ hệ thống.

Ở đây, **User Flow** thể hiện các lựa chọn và cách xử lý khi gặp trở ngại. U02 dùng wireframe để diễn tả thao tác cụ thể. U03 tập trung vào chuyển màn hình và trạng thái. **Task Flow** đi theo một đường đến khi đạt một mục tiêu. So sánh U02 và T02 để thấy khác biệt giữa trường hợp đặt sai ghim và trường hợp chọn đúng ngay lần đầu.

## Danh mục ảnh

| PNG 3200 × 1800 | SVG | Nội dung và căn cứ | Khi nào mở |
|---|---|---|---|
| [U01](anh/U01.png) | [SVG](svg/U01.svg) | Từ yêu cầu mới đến khi đội xuất phát và mở lại đơn. UC03, UC14, UC09, UC04. | Slide 8 |
| [U02](anh/U02.png) | [SVG](svg/U02.svg) | Mất GPS, sửa ghim sai và xác nhận điểm hẹn. US1 → R1 → UC03 → T1. | Slide 10 |
| [U03](anh/U03.png) | [SVG](svg/U03.svg) | Trang chính, biểu mẫu hai bước, trạng thái đơn và hộp thoại. US7 → R7 → UC04 → T4. | Slide 9, 13 |
| [U04](anh/U04.png) | [SVG](svg/U04.svg) | Sửa dữ liệu thiếu, so sánh hai đội, gửi qua An Phát. R2 → UC03 → K1, R3 → UC14 → T2. | Slide 11, 14 |
| [U05](anh/U05.png) | [SVG](svg/U05.svg) | Giữ đơn chờ duyệt, xem lại phụ phí hoặc xác nhận tổng tiền. R5–R6 → UC09, UC04 → T3–T4. | Slide 12 |
| [T01](anh/T01.png) | [SVG](svg/T01.svg) | Chọn đội và gửi một lần đến khi nhận mã. R3–R4 → UC14, UC03, UC04 → T2. | Slide 7 |
| [T02](anh/T02.png) | [SVG](svg/T02.svg) | Xác nhận điểm hẹn khi thiếu GPS, đặt đúng ngay lần đầu. R1 → UC03 → T1. | Slide 10 |
| [T03](anh/T03.png) | [SVG](svg/T03.svg) | Đối chiếu 160.000 đ và phụ phí 30.000 đ rồi duyệt 190.000 đ. R5 → UC09 bước 3–4 → T3. | Slide 12 |
| [T04](anh/T04.png) | [SVG](svg/T04.svg) | Phân biệt tiếp nhận với xuất phát, mở lại đúng đơn. R6–R7 → UC09 bước 5, UC04 → T4. | Slide 13 |
| [T05](anh/T05.png) | [SVG](svg/T05.svg) | Quay về từ S03, đổi vị trí GPS sang ghim thủ công, kiểm tra mô tả và liên hệ. R2 → UC03 → K1 trên HTML. | Slide 11, 14 |

T01–T05 là mã sơ đồ. T1–T4 là [nhiệm vụ dự kiến cho người thử](../P6-DANH-GIA.md). K1 là kiểm tra logic nội bộ. Chưa có kết quả người dùng.

## Giới hạn và nguồn

- Các hình minh họa luồng khách đã đăng nhập trong đơn mẫu #19. Minh Long chỉ để so sánh. Quay lại từ hộp thoại giữ nguyên đơn. Dừng ở báo giá là lựa chọn hợp lệ, chưa có nút từ chối trong demo. Các khoảng 1,2 giây, 5 giây và 6 giây mô phỏng phản hồi. Chỉ tính 20 phút di chuyển từ S04-T.
- [Bản HTML](../../B/demo.html) cho nhập và giữ dữ liệu khi sửa. U04 mô tả bản này. Theo lần rà trước, Figma có dữ liệu cố định, S03-C có thể mất tên dịch vụ khi gửi và S03 quay lại S02-M ngay cả khi dùng GPS. Xem [H5–H6](../P6-DANH-GIA.md) và [danh mục 17 frame](../P3-P4-MVP-LUONG.md). Không suy ra hai lỗi đó đã được sửa từ các hình này.
- Đối chiếu *Thực hành UX.docx*, bài 4 mục 1–4, *P4 Flow IA design*, slide 18 và 26, *P4 User Flow IA*, slide 20, 60 và 65. Bản đồ thông tin và HTA ở [bộ sơ đồ trong báo cáo](../so-do/). Word và PowerPoint vẫn dùng ảnh gốc. Bản xem trước cũ ở [figma-flows](../figma-flows/preview/).
- Codex hỗ trợ dựng SVG từ các bước và quy tắc chuyển màn hình, dùng [wireframe](../../B/wireframe/) cho U02 và [ảnh giao diện](../../B/anh/) cho các tác vụ. Nguồn ảnh gồm cả HTML và Figma theo [ghi chú thiết kế](../../B/THIET-KE.md). Bản ngoại tuyến được kết xuất riêng. Nếu thay đổi dữ liệu, cần cập nhật cả bản Figma. SVG chứa chữ và đường nối vector, riêng màn hình điện thoại là PNG nhúng.
- Để cập nhật, chỉnh [dung-luong.cjs](dung-luong.cjs) và chạy `node dung-luong.cjs` với Node.js, Playwright và Edge hoặc Chromium, có phông Arial. Chạy từ bản repo có thư mục B. Mở [index.html](index.html) kiểm tra lại đường đi sau khi xuất. Chỉ cần trình duyệt để xem hình có sẵn.

