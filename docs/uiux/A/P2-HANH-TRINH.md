# P2 · Người lái cần biết điều gì ở từng bước?

**Vấn đề thiết kế.** Khi xe thủng lốp ở nơi lạ, người lái có thể tìm thấy số liên hệ nhưng vẫn chưa giải quyết được ba việc. Hai bên có đang nói đến cùng một điểm hẹn? Giá nào đã bao gồm phụ phí? Đội cứu hộ đã đi hay mới nhận đơn?

Các chân dung dưới đây là **proto-persona**, xây từ [nghiên cứu tài liệu và tình huống M1–M3](P1-NGUON.md). Tên là hư cấu. Hành động, suy nghĩ và cảm xúc là giả thuyết phục vụ thiết kế. Phỏng vấn cần kiểm chứng cả trường hợp người lái nhờ bạn đồng hành tự xử lý được, vì khi ấy nhu cầu gọi dịch vụ có thể không xuất hiện.

### Hình dùng trong báo cáo và khi tập nói

| Nhân vật | Chân dung trong Word | Bản đồ hành trình để phóng to |
|---|---|---|
| Mai | [Hình 1.1](nguoi-dung/persona-mai.png) | [Bảng 1.4, ảnh dùng trên slide 4](nguoi-dung/hanh-trinh-mai.png) |
| Nam | [Hình 1.2](nguoi-dung/persona-nam.png) | [Bảng 1.5, ảnh dùng trên slide 5](nguoi-dung/hanh-trinh-nam.png) |

Giữ hành trình dạng bảng trong Word để sửa sau phỏng vấn. Slide 4 và 5 dùng phần avatar của từng thẻ cùng bản đồ hành trình ngang 16:9. [Mã dựng hình](nguoi-dung/dung-hinh.cjs) dùng Node.js, thư viện @napi-rs/canvas và phông Arial. Sau khi cập nhật nội dung, chạy `node dung-hinh.cjs` từ thư mục chứa mã, kiểm tra bốn PNG rồi thay các hình tương ứng trong tài liệu. Các minh họa do nhóm dựng từ kịch bản giả định, không đại diện cho người tham gia nghiên cứu.

## Mai · Người cần mô tả chỗ đứng bằng mốc quen thuộc

**Bối cảnh M1–M2.** Trên đường về muộn, Mai nhận ra cổng trường gần chỗ xe hỏng nhưng không biết số nhà. Điện thoại chưa cấp quyền vị trí. Mục tiêu là hẹn đúng điểm và tránh phải đọc lại toàn bộ thông tin.

**Bản đồ đồng cảm giả định.** Mai có thể mô tả biển hiệu gần nhất, nhìn quanh tìm mốc, lo thợ đến cổng khác và mong được xem lại điểm trước khi gửi. Cần hỏi Mai từng dựa vào dấu hiệu nào để biết hai người đã hiểu cùng một địa điểm.

| Giai đoạn | Cách xử lý hiện tại có thể xảy ra | Suy nghĩ, cảm xúc và khó khăn | Điểm chạm đề xuất và lợi ích cần kiểm chứng |
|---|---|---|---|
| Xe hỏng | Kiểm tra lốp, hỏi người gần đó | Lúng túng vì không biết tiệm nào mở | S01 đưa hành động gọi cứu hộ lên trang chính. Kiểm tra lần chạm đầu. |
| Hẹn chỗ | Đọc tên trường qua điện thoại | Lo nhầm cổng, GPS không có quyền | S02-E/G chỉ rõ thiếu vị trí và cho chọn điểm thủ công. |
| Xác nhận | Nhắc lại địa chỉ, mô tả xe | Chưa chắc bên kia đã hiểu | S02-V/M cho xem lại mốc và giữ mô tả. Nếu sai có thể đặt lại. |
| Gửi và chờ | Gọi lại xác nhận đã nhận tin | Muốn biết yêu cầu đã đến nơi | S03-L khóa lúc gửi. S04-W hiện mã đơn và bên cần phản hồi. |

**Cơ hội thiết kế.** Cho phép sửa riêng điểm hẹn trong biểu mẫu. Nếu người thử tìm được đường quay lại mà vẫn giữ mốc và mô tả, luồng đã hỗ trợ đúng mục tiêu thao tác. Bản đồ mô phỏng chỉ cho phép đánh giá cách xác nhận, chưa đánh giá độ chính xác địa lý.

## Nam · Người cân nhắc chi phí và thời gian gián đoạn

**Bối cảnh M3.** Nam thường di chuyển qua nhiều khu vực, cần quyết định có đáng trả thêm để rút ngắn thời gian chờ. Mục tiêu là biết tổng chi phí trước khi đồng ý và phân biệt đã tiếp nhận với đã xuất phát.

**Bản đồ đồng cảm giả định.** Nam có thể hỏi giá và giờ đến, so sánh các phương án, cân nhắc phụ phí và sốt ruột khi tiến độ chưa rõ. Cần hỏi thời điểm Nam thực sự biết giá cuối cùng trong lần gọi hỗ trợ gần nhất.

| Giai đoạn | Cách xử lý hiện tại có thể xảy ra | Suy nghĩ, cảm xúc và khó khăn | Điểm chạm đề xuất và lợi ích cần kiểm chứng |
|---|---|---|---|
| Tìm dịch vụ | Hỏi vài nơi, ghi nhớ từng giá | Phân vân giữa rẻ và nhanh | S03 đặt giá, khoảng cách và thời gian cùng vị trí trên hai thẻ. |
| Nhận báo giá | Hỏi lại chi phí phát sinh | Dè dặt khi tổng tiền thay đổi | S04-Q cho đối chiếu 160.000 đ, 30.000 đ phụ phí và tổng 190.000 đ. |
| Quyết định | Nhắc lại giá trước khi đồng ý | Muốn còn cơ hội kiểm tra | S04-D nhắc tổng và hệ quả, cho quay lại Q mà chưa duyệt. |
| Theo dõi | Liên hệ lại hỏi thợ đã đi chưa | Dễ tính thời gian từ khi đồng ý | S04-A/T tách hai sự kiện. S01-T mở lại đúng đơn đang xử lý. |

**Cơ hội thiết kế.** Đặt câu hỏi về thời gian ngay sau khi khách duyệt, rồi sau khi đội xuất phát. Nếu người thử tính từ lúc duyệt, thử hiển thị mốc xuất phát cụ thể cạnh dự kiến đến.

## Kịch bản storyboard · Một lần gọi cứu hộ của Mai

Hình 1.3–1.4 trong Word trình bày sáu cảnh với chú thích riêng. Cảnh 1 dùng ảnh trang chính S01 kèm mô tả hoàn cảnh của Mai. Các ảnh giao diện đính kèm minh họa điểm chạm. Theo [ghi chú của B](../B/THIET-KE.md), cảnh 2, 3, 6 dùng ảnh HTML, cảnh 4, 5 dùng ảnh Figma.

| Cảnh | Khung hình và hành động | Điểm cần truyền đạt |
|---|---|---|
| 1 | Mai đứng gần cổng trường, xe xẹp lốp, tiệm bên đường đã đóng. | Nhìn thấy địa danh nhưng chưa biết đọc địa chỉ thế nào. |
| 2 | [Màn hình yêu cầu vị trí](../B/anh/S02-E.png) xuất hiện khi GPS bị từ chối. | Mai còn cách khác để hẹn chỗ. |
| 3 | Mai chạm bản đồ và [xem lại điểm hẹn](../B/anh/S02-V.png). | Kiểm tra trước khi chọn đơn vị. |
| 4 | Mai [so sánh hai đội](../B/anh/S03.png), gửi cho An Phát và nhận mã #19. | Có thể nhận biết yêu cầu đã gửi. |
| 5 | Mai [xem khoản chênh](../B/anh/S04-Q.png), mở hộp thoại, quay lại kiểm tra rồi đồng ý. | Tổng tiền được chốt sau xác nhận. |
| 6 | Mai [mở lại đơn sau khi đội lên đường](../B/anh/S04-T.png). | Khoảng 20 phút được tính từ khi xuất phát. |

Căn cứ phương pháp gồm *Thực hành UX.docx*, Bài 2, *P2 User Understanding*, slide 9–13, 21–24, 30–37 và *HCI 07 User Research*, slide 80, 86, 93. Mỗi bản đồ giữ góc nhìn của một người. Storyboard minh họa một nhánh cụ thể.
