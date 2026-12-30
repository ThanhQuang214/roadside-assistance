# P1 · Căn cứ cho kịch bản xe máy thủng lốp

**Phương pháp hiện có** là nghiên cứu tài liệu công khai và xây tình huống mô phỏng. Chưa có biên bản phỏng vấn của nhóm trong bộ tài liệu đã kiểm tra. Đề P1 yêu cầu phỏng vấn ít nhất 3 người dùng mục tiêu. Các tình huống dưới đây dùng để định hướng thiết kế và soạn câu hỏi. Số buổi phỏng vấn thực tế phải được báo cáo riêng.

**Phát biểu vấn đề cần kiểm chứng.** Khi xe thủng lốp ở nơi lạ và các tiệm gần đó đã đóng cửa, người đi xe máy cần tìm được người có thể đến đúng điểm hẹn và biết số tiền phải trả cùng thời gian chờ trước khi quyết định. Biết số điện thoại của một đội cứu hộ mới giải quyết được khâu liên hệ. Nhóm cần tìm hiểu người lái và thợ thống nhất địa điểm, chi phí và thời điểm gặp nhau ra sao.

## Ba nguồn có thể kiểm tra

| Nguồn và loại bằng chứng | Điều nguồn cho biết | Câu hỏi thiết kế cho ResQRoad |
|---|---|---|
| [Báo Tin tức và Dân tộc, phóng sự đội SOS Bà Điểm, 11/05/2026](https://baotintuc.vn/phong-su-dieu-tra/theo-chan-doi-sos-ba-diem-va-xe-mien-phi-xuyen-dem-20260511130213635.htm) · Trường hợp cụ thể | Bài viết kể một người đi làm về bị nổ lốp vào buổi tối, phải dắt bộ vì tiệm đã đóng cửa. Một người đi đường giúp liên hệ đội hỗ trợ. | Người lần đầu gặp sự cố tìm trợ giúp từ đâu? Họ làm gì khi chưa biết đơn vị nào còn nhận việc? |
| [ZuttoRide Việt Nam, mục thực hiện yêu cầu cứu hộ](https://zuttoride.vn/ung-dung) · Dịch vụ tự mô tả | Luồng có chọn sự cố, xác định vị trí bằng ứng dụng, tổng đài tiếp nhận và triển khai cứu hộ. | S02 cần cho kiểm tra và sửa vị trí như thế nào nếu GPS thiếu chính xác hoặc bị từ chối? |
| [Hello Thợ, quy trình cứu hộ xe máy](https://hellotho.com/cuu-ho-xe-may/) · Dịch vụ tự mô tả | Người gọi cung cấp vị trí, loại xe và biểu hiện. Thợ kiểm tra và báo giá tại chỗ rồi khách quyết định. | Với ResQRoad, khách duyệt tổng giá trước khi đội lên đường. Cần phân biệt ước tính với tổng giá thế nào? |

Mô tả dịch vụ phản ánh quy trình do nhà cung cấp công bố. Phóng sự phản ánh một hoàn cảnh cụ thể. Chưa đủ căn cứ ước lượng tỷ lệ người gặp khó khăn hay khẳng định ứng dụng cải thiện hiệu quả.

## So sánh các cách tìm trợ giúp

Đối chiếu theo *Thực hành UX.docx*, Bài 1 mục 4 và *P1 Problem discovery*, slide 47–48, 55. Hai dịch vụ trực tiếp nhận yêu cầu cứu hộ xe máy. Phương án gián tiếp là nhờ cộng đồng kết nối. Nhóm chỉ phân tích những điểm chạm được công bố, chưa thao tác trên ứng dụng của đối thủ. Nội dung một nguồn bỏ ngỏ chưa đủ để kết luận dịch vụ thiếu tính năng.

| Giải pháp và nguồn | Điểm mạnh trong tình huống xe hỏng | Giới hạn hoặc điều chưa rõ | Cơ hội và cách kiểm tra |
|---|---|---|---|
| [ZuttoRide](https://zuttoride.vn/ung-dung) · trực tiếp, ứng dụng và tổng đài, có thẻ thành viên | Chọn sự cố và xác định vị trí trước khi tổng đài tiếp nhận. GPS có thể giảm việc đọc địa chỉ qua điện thoại. | Hướng dẫn bốn bước chưa nói rõ cách xử lý nếu khách từ chối định vị. Chưa có giá đủ để so cùng ca vá lốp. | R1 · Cho đặt lại ghim và kiểm tra mốc trước khi tìm đội. T1 quan sát người thử có tự xác nhận được không. |
| [Hello Thợ](https://hellotho.com/cuu-ho-xe-may/) · trực tiếp, gọi thợ đến nơi | Khách chỉ cần mô tả biểu hiện. Thợ xem xe và báo giá trước khi sửa. Trang dịch vụ nêu phí đến nơi 50.000–100.000 đ tùy khu vực. | Phí đến nơi khác tổng tiền sửa. Theo quy trình này khách còn chờ thợ kiểm tra mới biết giá sửa. | R3, R5 · So sánh ước tính ở S03 rồi tách phụ phí và tổng báo trước khi đội đi ở S04-Q. T2–T3 kiểm tra cách hiểu hai mức giá. |
| [Nhờ người đi đường liên hệ SOS Bà Điểm](https://baotintuc.vn/phong-su-dieu-tra/theo-chan-doi-sos-ba-diem-va-xe-mien-phi-xuyen-dem-20260511130213635.htm) · gián tiếp, hỗ trợ cộng đồng | Một người gặp sự cố ban đêm được kết nối với đội vá xe miễn phí dù chưa biết nơi gọi. | Trong ca được thuật lại, người lái phụ thuộc vào người biết cách liên hệ. Phạm vi địa phương ở TP.HCM khác bối cảnh mẫu tại Hà Nội. | R4, R6 · Hiện mã yêu cầu và mốc đội xuất phát. T2 và T4 kiểm tra người lái phân biệt gửi thành công với đội đã đi ra sao. |

**Giả thuyết giá trị.** Với ca vá lốp mẫu, người lái có thể tự kiểm tra điểm hẹn, xem phần giá thay đổi và biết khi nào bắt đầu tính thời gian chờ. Nếu chẩn đoán tại chỗ làm thay đổi phạm vi sửa, nhóm còn phải nghiên cứu cách thống nhất lại giá. Không dùng số tiền trong đơn #19 để so giá thị trường. Xem [yêu cầu và use case](P3-P4-MVP-LUONG.md).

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

Sau mỗi buổi, thêm một dòng cho mỗi sự kiện đáng chú ý. Khi đủ tối thiểu ba người, nhóm các dòng theo vấn đề, giữ cả ý kiến trái chiều và ghi mã bằng chứng cho từng thay đổi ở [P2](P2-HANH-TRINH.md).

| Mã người và sự kiện | Bối cảnh, hành động hoặc lời kể | Nhu cầu suy ra | M1–M3 được ủng hộ hay bị bác bỏ? | Hệ quả cho thiết kế |
|---|---|---|---|---|
| | | | | |
