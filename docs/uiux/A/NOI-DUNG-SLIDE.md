# Phần A giao B cho bản trình chiếu tiếp theo

Đã đối chiếu 10 slide ở `e82b176`. Số dưới đây theo bản đó. Giữ các slide 1–3 và 6–9 làm khung. Tách 4 và 5 thành các trang ngắn nếu cần, tránh thu nhỏ chữ. Phần 10 tách rà soát nội bộ khỏi thử nghiệm với người dùng.

## Slide 4 · Hai người lái có thể vướng ở hai thời điểm khác nhau

**Trên slide** · Hai chân dung giả định từ [tình huống M1–M3](P1-NGUON.md).

| Mai, đi làm về muộn | Nam, chạy xe qua nhiều khu vực |
|---|---|
| Nhận ra cổng trường nhưng không biết số nhà. Muốn thợ tìm đúng nơi khi GPS bị từ chối. | Muốn biết có đáng trả thêm để được hỗ trợ sớm hơn và khi nào phải có mặt ở điểm hẹn. |
| Nhờ chỉ đường → mô tả qua điện thoại → lo thợ đến nhầm cổng. | Hỏi nhiều nơi → nhận giá khác nhau → gọi lại hỏi thợ đã đi chưa. |
| Đề xuất đặt ghim, xem lại mốc và giữ thông tin đã nhập. | Đề xuất so sánh, duyệt tổng tiền và tách lúc nhận đơn khỏi lúc xuất phát. |

**Lời nói.** “Hai người có thể cùng bị thủng lốp. Với Mai, một cuộc gọi vẫn chưa giải quyết được chuyện đứng ở cổng nào. Với Nam, có người nhận đơn rồi vẫn còn câu hỏi bao giờ đội xuất phát. Đây là hai giả thuyết thiết kế cần kiểm chứng.”

**Hình.** Dùng [S02-V](../B/anh/S02-V.png) cạnh Mai và [S04-A](../B/anh/S04-A.png) cạnh Nam. Nếu tách trang, dùng hành trình chi tiết tại [P2](P2-HANH-TRINH.md).

## Slide 5 · Chọn MVP theo ba quyết định của người lái

| Việc cần làm | Phần phải có | Cách nhận ra đã xong |
|---|---|---|
| Hẹn đúng chỗ | Kiểm tra ghim, xử lý mất GPS và mô tả sự cố | Có điểm hẹn đã xác nhận |
| Chọn và gọi đội | So sánh dịch vụ, gửi một lần, nhận mã đơn | Có đơn #19 chờ công ty báo giá |
| Duyệt và chờ | Xem tổng, kiểm tra lại, duyệt và theo dõi | Biết đội đã xuất phát hay còn chờ |

**Lời nói.** “UC14 cho biết có những lựa chọn nào. Khách chọn đội và gửi ở UC03 mới có mã theo dõi. Trong UC09, công ty báo giá ở bước 3, khách đồng ý ở bước 4, đội báo xuất phát ở bước 5. Đóng hộp thoại chỉ quay lại xem giá. Khách theo dõi các thay đổi đó ở UC04.”

**Trang bổ sung sau slide 5.** Đặt đường chính S01 → S02 → S03 → S04 theo hàng ngang. Bên dưới vẽ vòng đặt ghim quay lại S02 và vòng xem lại giá S04-D → S04-Q. Trang chủ có lối mở lại đơn. Giải thích vì sao dùng nút theo bước và hộp thoại tại chỗ. Dùng [story map và sơ đồ](P3-P4-MVP-LUONG.md).

## Slide 6–9 · Kịch bản demo

- Chạy [prototype S01](https://www.figma.com/proto/qpgIuNJpbUiclOk7iQfGLV/ResQRoad?page-id=0%3A1&node-id=3-4&starting-point-node-id=3%3A4&scaling=scale-down) sau khi sửa phần bản đồ. Nếu cần, mở [demo ngoại tuyến](../B/demo.html) trên máy đã tải tệp. Ghi rõ phiên bản đang dùng.
- Mô phỏng mất GPS, đặt và xác nhận ghim. Ở S03 hỏi “Phương án nào rẻ hơn, phương án nào dự kiến đến sớm hơn?”. Minh Long rẻ hơn 15.000 đ theo ước tính. An Phát dự kiến sớm hơn 10 phút. Đơn #19 chỉ gửi được cho An Phát.
- Ở Q mở hộp thoại rồi quay lại. Hỏi “Tổng nào sẽ được duyệt?”. Ước tính 160.000 đ cộng 30.000 đ phụ phí thành 190.000 đ. Duyệt lần nữa. Đọc ngay “Đã tiếp nhận” trước khi tự chuyển sang “Đang xử lý”. Về trang chính rồi mở lại đơn.
- Gắn liên kết chạy vào nút hoặc ảnh trên slide 6, kiểm tra khi trình chiếu. Bản PPTX v1 chưa có liên kết ngoài. Ghi xuất xứ ảnh trong ghi chú thuyết trình theo [THIET-KE.md](../B/THIET-KE.md).

## Slide 10 · Người thử có hiểu đúng điểm hẹn, giá và lúc xuất phát?

**Trên slide.** Kế hoạch thử với ít nhất hai người đi xe máy. Bốn nhiệm vụ gồm xác nhận điểm hẹn, so sánh và gửi yêu cầu, kiểm tra báo giá, mở lại đơn. Ghi số người tự hoàn thành trên tổng số thực hiện, thời gian, lỗi và hỗ trợ. Xem [phiếu P6](P6-DANH-GIA.md).

**Lời nói.** “Chúng em đã tự chạy luồng và phát hiện nét bản đồ che chữ. Với người dùng, chúng em cần kiểm tra liệu họ có hiểu thời điểm tính 20 phút và số tiền thực sự đồng ý trả hay không. Người chọn Minh Long vẫn có thể so sánh đúng, dù bản mẫu chỉ mô phỏng gửi cho An Phát.”

Khi đã thử thật, thay phần kế hoạch bằng kết quả theo từng nhiệm vụ và một thay đổi có ảnh trước/sau. Số liệu cần đi cùng phiên bản và mẫu số thực tế.
