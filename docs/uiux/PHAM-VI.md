# Phạm vi v1 · Gọi cứu hộ xe máy và theo dõi báo giá

**Có thể triển khai ngay.** Mục tiêu demo là người lái xe bị thủng lốp ở nơi lạ có thể báo đúng vị trí, so sánh đơn vị, gửi yêu cầu, hiểu tổng giá và biết đội cứu hộ đã đi chưa. Đây là kịch bản thiết kế. Dùng giao diện di động phía khách đã đăng nhập. Phản hồi công ty được mô phỏng trong prototype. B có thể dùng một ảnh C02 riêng khi giải thích nguồn báo giá.

## Danh sách frame và tương tác giao B

| Mã | Nội dung và hành động | Phản hồi và điểm đến |
|---|---|---|
| S01 · Trang chính | Nút chính “Gọi cứu hộ ngay”. Hiển thị lối vào đơn đang theo dõi khi có đơn. | Tạo mới → S02. Xem đơn → S04 đúng trạng thái. |
| S02 · Thông tin sự cố | Kiểm tra ghim, sửa mốc địa chỉ, chọn xe máy, mô tả “Xe máy bị thủng lốp sau”, số liên hệ và ảnh tùy chọn. | Tìm cứu hộ → S03. Thiếu vị trí → chỉ chỗ cần sửa. Mất GPS → S02-G. |
| S02-G · Nhánh mất GPS | Thông báo thiếu quyền. Cho đặt ghim bằng tay và xem lại vị trí. | Xác nhận điểm → S02 giữ thông tin. Cho đi tiếp khi đã đủ dữ liệu. |
| S03 · Chọn đơn vị | Dịch vụ gợi ý có thể sửa. So sánh giá ước tính, khoảng cách, thời gian dự kiến, đánh giá. Chọn một đơn vị. | Sửa thông tin → S02 giữ dữ liệu. Gửi → S04-W. Khóa nút khi đang gửi. |
| S04-W · Chờ báo giá | Đơn #19 đã gửi. Công ty chưa báo tổng giá. | Mô phỏng phản hồi công ty → S04-Q. Phân biệt bước mô phỏng trong kịch bản demo với nút khách có thể bấm. |
| S04-Q · Chờ khách duyệt giá | Giá niêm yết ước tính 160.000 đ. Tổng công ty báo 190.000 đ đã gồm phụ phí. Dự kiến 20 phút kể từ lúc đội lên đường. | Duyệt giá → S04-D. Nếu có nút từ chối, nối nhánh xác nhận từ chối → Đã hủy. |
| S04-D · Hộp thoại | Xem lại tổng 190.000 đ, nêu hệ quả khi đồng ý. | Quay lại → S04-Q, giữ nguyên đơn. Đồng ý giá → S04-A. |
| S04-A · Đã tiếp nhận | Hiện tổng đã duyệt và “Chờ công ty lên đường”. | Khi công ty báo xuất phát, mô phỏng chuyển sang S04-T. |
| S04-T · Đang xử lý | Đội đã lên đường. Hiện thời gian dự kiến và thông tin đơn. | Kết thúc demo chính. Có thể quay về trang chính và mở lại đơn. |

**Giữ đúng ý nghĩa.** S02 và S03 là hai bước của luồng tạo yêu cầu. S04-W và S04-Q cùng thuộc Pending. S04-D là hộp thoại. Duyệt giá và lên đường là hai sự kiện khác nhau. Dữ liệu giá lấy từ ảnh đơn #19. Trên giao diện hiện có, mô tả cần 10–500 ký tự. Khi đổi hành vi để cải tiến, ghi rõ lý do và chỉ số dự kiến kiểm tra.

**Phần để sau nếu còn thời gian** gồm tự chọn dịch vụ khi AI lỗi, mở rộng bán kính khi danh sách trống, hủy chủ động UC05 và luồng công ty đầy đủ. Phạm vi demo này kết thúc trước thanh toán, quản trị và đánh giá dịch vụ.

## B bàn giao những gì?

1. File Figma nhóm gồm wireframe, UI kit, hi-fi và prototype. UI kit có kiểu chữ, màu, khoảng cách, nút, trường nhập, chọn điểm, thẻ đơn vị, thẻ báo giá, nhãn trạng thái và hộp thoại. Tận dụng component và dùng chữ chỉnh sửa được.
2. Link xem thiết kế, link chạy từ S01 và cách mở nhánh GPS. Tự đi thử đường chính, nhánh GPS và quay lại từ hộp thoại. Ghi đường nào đã chạy và phần mô phỏng. Lưu phiên bản trước khi thử P6.
3. Trong `B/THIET-KE.md`, mỗi quyết định cần ghi nhu cầu giả định, thao tác, phản hồi, lý do, mã frame và cách đánh giá. Ví dụ với S04-Q, hỏi người dùng cần duyệt số tiền nào và thời gian được tính từ lúc nào. Kèm ảnh dự phòng theo mã frame trong `B/anh/`.
4. Khung slide đề xuất gồm bối cảnh, nguồn và giới hạn, persona và hành trình, MVP, luồng và điều hướng, UI kit, demo, đánh giá và cải tiến. B ghép phần A gửi vào PowerPoint. Khi A chưa có kết quả P6, để phần đó ở trạng thái kế hoạch.

## Nguồn hiện trạng trong repo

- [Trang chính](../report/screenshots/S01-home.png) · [Nhập sự cố](../report/screenshots/S02-create.png) · [Chọn đơn vị](../report/screenshots/S03-pick.png) · [Báo giá](../report/screenshots/S04-quote.png) · [Đã tiếp nhận](../report/screenshots/S04-accepted.png) · [Theo dõi](../report/screenshots/S04-tracking-osrm.png) · [Điều phối](../report/screenshots/C02-detail-pending.png).
- [UI kit và liên kết Figma M4, mục 5](../design/M4-tuan1-ui-kit.md) · [Tạo đơn](../../src/rescue-request/CreateRequestPage.tsx) · [Theo dõi](../../src/rescue-request/TrackRequestPage.tsx) · [UC03, UC04, UC14](../uml/use-case.md) · [UC09 bước 3–5 và các ngoại lệ](../uml/uc09.md).
