# P1 · Căn cứ cho kịch bản xe máy thủng lốp

**Phương pháp hiện có** là nghiên cứu tài liệu công khai và xây tình huống mô phỏng. Chưa có biên bản phỏng vấn của nhóm trong bộ tài liệu đã kiểm tra. Đề P1 yêu cầu phỏng vấn ít nhất 3 người dùng mục tiêu. Các tình huống dưới đây dùng để định hướng thiết kế và soạn câu hỏi. Số buổi phỏng vấn thực tế phải được báo cáo riêng.

## Ba nguồn có thể kiểm tra

| Nguồn và loại bằng chứng | Điều nguồn cho biết | Câu hỏi thiết kế cho ResQRoad |
|---|---|---|
| [Báo Tin tức và Dân tộc, phóng sự đội SOS Bà Điểm, 11/05/2026](https://baotintuc.vn/phong-su-dieu-tra/theo-chan-doi-sos-ba-diem-va-xe-mien-phi-xuyen-dem-20260511130213635.htm) · Trường hợp cụ thể | Bài viết kể một người đi làm về bị nổ lốp vào buổi tối, phải dắt bộ vì tiệm đã đóng cửa. Một người đi đường giúp liên hệ đội hỗ trợ. | Người lần đầu gặp sự cố tìm trợ giúp từ đâu? Họ làm gì khi chưa biết đơn vị nào còn nhận việc? |
| [ZuttoRide Việt Nam, mục thực hiện yêu cầu cứu hộ](https://zuttoride.vn/ung-dung) · Dịch vụ tự mô tả | Luồng có chọn sự cố, xác định vị trí bằng ứng dụng, tổng đài tiếp nhận và triển khai cứu hộ. | S02 cần cho kiểm tra và sửa vị trí như thế nào nếu GPS thiếu chính xác hoặc bị từ chối? |
| [Hello Thợ, quy trình cứu hộ xe máy](https://hellotho.com/cuu-ho-xe-may/) · Dịch vụ tự mô tả | Người gọi cung cấp vị trí, loại xe và biểu hiện. Thợ kiểm tra và báo giá tại chỗ rồi khách quyết định. | Với ResQRoad, khách duyệt tổng giá trước khi đội lên đường. Cần phân biệt ước tính với tổng giá thế nào? |

Mô tả dịch vụ phản ánh quy trình do nhà cung cấp công bố. Phóng sự phản ánh một hoàn cảnh cụ thể. Chưa đủ căn cứ ước lượng tỷ lệ người gặp khó khăn hay khẳng định ứng dụng cải thiện hiệu quả.

## Ba tình huống mô phỏng để kiểm tra thiết kế

| Tình huống giả định | Hành động hiện tại có thể xảy ra | Giả thuyết và điểm cần kiểm tra |
|---|---|---|
| M1 · Tan ca tối, xe thủng lốp, hàng sửa xe đóng cửa | Dắt xe, hỏi người đi đường, tìm số điện thoại | Nếu thấy các đơn vị còn khả dụng, người lái có chọn được nơi hỗ trợ ở S03? |
| M2 · Đứng gần một ngã rẽ lạ, điện thoại từ chối định vị | Đọc biển hiệu hoặc mô tả mốc qua điện thoại | Nếu có thể đặt ghim và thêm mốc, người lái có chỉ đúng điểm ở S02-G? |
| M3 · Thấy ước tính 160.000 đ và nhận báo giá 190.000 đ | Gọi lại để hỏi phụ phí và thời điểm xuất phát | Khi xem S04-Q và S04-A, người lái có nói đúng tổng tiền và thời điểm bắt đầu tính 20 phút? |

Các con số M3 lấy từ [ảnh đơn mẫu #19](../../report/screenshots/S04-quote.png). Các hành động trong bảng là giả định. Dùng nhãn “tình huống mô phỏng” khi đưa lên slide hoặc báo cáo.

## Bộ câu hỏi ngắn nếu thu thập bổ sung

1. Lần gần nhất xe gặp sự cố ở ngoài đường, bạn đang ở đâu và đã làm gì đầu tiên?
2. Bạn nhờ ai giúp? Có lúc nào phải đổi cách tìm hỗ trợ? Vì sao?
3. Hai bên xác định nơi gặp bằng cách nào? Bạn mô tả tình trạng xe ra sao?
4. Bạn biết số tiền và thời gian chờ vào lúc nào? Điều gì khiến bạn thay đổi quyết định?

Mỗi buổi thực tế ghi mã ẩn danh, bối cảnh, câu trả lời gốc, diễn giải riêng và điểm trái với giả thuyết nếu có.
