# ResQRoad · Thiết kế di động cho đơn #19

[Thiết kế](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV) · [Chạy từ S01](https://www.figma.com/proto/qpgIuNJpbUiclOk7iQfGLV/ResQRoad?page-id=0%3A1&node-id=3-4&starting-point-node-id=3%3A4&scaling=scale-down) · [Ảnh](anh/) · [Wireframe](wireframe/) · [Bản ngoại tuyến](demo.html)

## P4 · Bố cục và điều hướng

Người lái xe có thể biết tên một cổng trường nhưng không nhớ số nhà. Vì vậy, ở bước đầu tiên của quy trình tạo đơn, nhóm đặt bản đồ và mốc địa chỉ cạnh nhau. Khi GPS không có quyền truy cập, người lái chọn điểm trên bản đồ rồi kiểm tra lại trước khi tìm thợ. Bước thứ hai dành riêng cho việc so sánh đơn vị. Cách chia này cho phép sửa nơi hẹn mà vẫn giữ mô tả sự cố và số liên hệ.

Trang chính có hai lối vào. Người chưa có đơn bắt đầu ở S01. Sau khi đội xuất phát, người lái có thể về S01-T và mở lại đúng đơn đang theo dõi. Hai trạng thái chờ ở S04 có cùng mã Pending nhưng khác người cần hành động. Đầu tiên công ty cần báo giá, sau đó khách cần duyệt.

| Màn hình | Thao tác, phản hồi và lý do | Cách đánh giá dự kiến |
|---|---|---|
| [S01](anh/S01.png) | Nút gọi mở S02. Hiện mốc địa chỉ để khách phát hiện sớm vị trí sai. | Ghi lần chạm đầu và thời gian tìm nút. |
| [S02](anh/S02.png) | Kiểm tra ghim, mốc, xe máy, mô tả 10–500 ký tự, liên hệ và ảnh tùy chọn. Tìm cứu hộ mở S03. | Quan sát khách có nhận ra mốc sai và sửa được không. |
| [S02-E](anh/S02-E.png), [G](anh/S02-G.png), [V](anh/S02-V.png), [M](anh/S02-M.png) | Khi thiếu vị trí, chỉ lỗi ở mục ghim. Đặt ghim, xem lại rồi xác nhận. Giữ thông tin để tránh nhập lại. | Đếm lần đặt lại, số người hoàn tất không cần gợi ý. |
| [S03](anh/S03.png) | Đổi dịch vụ hoặc so giá, khoảng cách, thời gian và sao cùng thứ tự. Sửa thông tin quay về S02. Gửi khóa nút tại S03-L để tránh gửi trùng. | Hỏi vì sao chọn đơn vị và giá nào còn có thể đổi. |
| [S04-W](anh/S04-W.png) | Đơn đã gửi, chưa có tổng. Sau 5 giây phản hồi mô phỏng mở Q. | Hỏi ai cần hành động tiếp. |
| [S04-Q](anh/S04-Q.png) | Tách 160.000 đ ước tính và 30.000 đ phụ phí. Nút lặp lại tổng 190.000 đ để giảm nhầm lẫn. | Yêu cầu đọc số tiền sẽ duyệt và giải thích chênh lệch. |
| [S04-D](anh/S04-D.png) | Hộp thoại nhắc hệ quả. Quay lại Q giữ đơn. Đồng ý chuyển A. | Kiểm tra quay lại có bị hiểu nhầm là hủy đơn không. |
| [S04-A](anh/S04-A.png) | Đã tiếp nhận, chờ xuất phát. Sau 6 giây công ty mô phỏng báo đi. | Hỏi đội đã đi chưa trước khi chuyển T. |
| [S04-T](anh/S04-T.png) | Thông báo đã lên đường. Khách về trang chính rồi mở lại đơn. | Hỏi 20 phút bắt đầu từ lúc nào và yêu cầu tìm lại đơn. |

## P5 · Phần viết cho báo cáo

Nhóm kế thừa font Inter, màu xanh #2563EB và nút chính cao 56 px của UI kit M4. Trên khung 390 × 844 px, lề ngang 20 px để lại 350 px cho thẻ và nút. Các thẻ đặt thông tin cùng loại ở cùng vị trí để người lái dễ so sánh. Nhãn trạng thái luôn có chữ để người xem không phải đoán ý nghĩa qua màu sắc. Bản đồ là sơ đồ minh họa.

Tại S04-Q, phần tổng tiền dùng cỡ chữ 34 px. Hộp thoại S04-D lặp lại số tiền và cho phép quay lại kiểm tra. Sau khi duyệt, S04-A cho biết công ty đã nhận đơn nhưng đội vẫn chưa xuất phát. S04-T mới bắt đầu mốc dự kiến 20 phút. Đây là các quyết định thiết kế cần kiểm tra với người dùng. Nhóm chưa có kết quả đo hiệu quả.

**Hình cho Word.** Đặt S02-G và S02-V cạnh nhau để minh họa thao tác chọn điểm. Đặt S04-Q và S04-D cạnh nhau để giải thích quyết định về giá. Dùng S04-A và S04-T khi so sánh hai sự kiện. Ảnh S02, S03, S03-L, S04-Q/D/A xuất từ Figma. Các ảnh còn lại chụp từ bản HTML tương đương để tránh lỗi tràn nét bản đồ. Hai bản có khác biệt nhỏ về chữ, khoảng cách và điều khiển.

## Chạy thử và giới hạn

- Mở demo.html trên máy, không cần cài đặt. Chọn Wireframe bên dưới để chạy bản xám. Nhấn Bắt đầu lại để xóa trạng thái. Bản HTML cho sửa mốc, mô tả, liên hệ, nhấn bản đồ và chọn dịch vụ. Ảnh chỉ mô phỏng thao tác thêm/bỏ. Không nhập dữ liệu cá nhân thật.
- Luồng chính đi từ S01 → S02 → S03 → S03-L (1,2 giây) → W → Q → D → A → T → S01-T → T. Thử thêm Q → D → Q. Nhánh GPS đi từ S02 → Mất GPS → Đặt ghim → chạm bản đồ → xác nhận → Tìm cứu hộ.
- Figma sử dụng mẫu cố định. Đổi dịch vụ chuyển giữa hai nhãn, chọn Minh Long chỉ xem so sánh, gửi đơn #19 theo An Phát. Sửa thông tin trở về biến thể đã xác nhận mốc. Hộp thoại dùng frame phủ tối. Không có thanh toán, từ chối hay điều phối thật. Tên, địa điểm, số liên hệ che bớt, đánh giá và khoảng cách là ví dụ. Giá theo PHAM-VI v1, phụ phí bằng hiệu hai số tiền.
- Trước P6, dùng cùng một bản cho mọi người và ghi mã commit. Bản online cần bật Clip content tại Map/LocationPicker. Để tách 3 trang và bổ sung 17 wireframe, mở đúng file bằng Figma Desktop, chọn Plugins → Development → Import plugin from manifest, chọn [manifest.json](figma/manifest.json), chạy ResQRoad – Tách 3 trang một lần. Plugin nhận diện theo mã màn hình và tên UI kit, không truy cập mạng. Đã kiểm cú pháp và thử chia trang trên dữ liệu mô phỏng, chưa chạy được trên Figma. Có thể kéo thẳng 14 PNG trong wireframe vào file nếu chỉ cần đối chiếu. Không chỉnh file IT4490.
- A cần kiểm tra quyền vào Drafts bằng tài khoản riêng. Nếu bị chặn, chủ file chia sẻ cho tài khoản nhóm. Chưa có phỏng vấn hay kiểm thử người thật trong kết quả B.

## Nhật ký AI ngày 30/12/2026

**Yêu cầu đã nhận** (trích nguyên văn tin nhắn nhóm)

> Ông phụ trách Figma, UI Kit, Wireframe, Hi-fi Prototype có tương tác, viết phần giải thích thiết kế của bạn cho báo cáo.
>
> Làm đến đâu cập nhật TIEN-DO.md, commit và push đến đấy, kể cả chưa hoàn thiện, để hai bên biết tiến độ và tận dụng kết quả của nhau.

**Đầu vào** gồm [prompt B đầy đủ](../README.md), [phạm vi v1](../PHAM-VI.md), tiến độ A/B, [nguồn P1](../A/P1-NGUON.md), [nháp slide](../A/NOI-DUNG-SLIDE.md), UI kit M4, design-tokens.css, CreateRequestPage và TrackRequestPage. Đề thực hành UX cung cấp yêu cầu P4–P6.

**Lệnh mô tả thực dùng trong Figma MCP qua Codex**

1. “Tạo UI kit theo M4 với biến màu, kiểu chữ và thành phần dùng lại”
2. “Dựng UI kit với nhãn tự căn giữa trong component gốc”
3. “Dựng màn hình hi-fi, nối thao tác và kiểm tra đích của từng liên kết”
4. “Giới hạn đường phố trong khung bản đồ và tạo chín wireframe xám” (hết lượt, chưa ghi).

**Chỉnh sửa và kiểm chứng.** Codex chuyển căn giữa nhãn về component gốc vì instance không cho đổi tọa độ con. Sau khi kiểm ảnh, Codex tạo bản HTML giới hạn nét bản đồ, cho thử nhập liệu và dùng Playwright trên Edge để kiểm tra điều hướng. Bản ghi này mô tả công việc do AI thực hiện, chưa có phản hồi người thật. Slide dùng tóm tắt nguồn của A. Các giả định vẫn cần đối chiếu phỏng vấn.
