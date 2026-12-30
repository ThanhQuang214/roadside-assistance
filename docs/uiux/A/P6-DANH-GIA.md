# P6 · Đánh giá luồng gọi cứu hộ và duyệt báo giá

## Rà soát nội bộ trước khi thử người dùng

Mốc đối chiếu là [bàn giao B](../B/TIEN-DO.md) tại `e82b176`. A đã mở được [file thiết kế](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV) và [prototype từ S01](https://www.figma.com/proto/qpgIuNJpbUiclOk7iQfGLV/ResQRoad?page-id=0%3A1&node-id=3-4&starting-point-node-id=3%3A4&scaling=scale-down) ở chế độ khách. Lượt rà này do Codex thực hiện qua trình duyệt. Chưa có người tham gia P6.

- Đã đi từ S01 qua “Mất GPS”, đặt và xác nhận ghim, xem hai đơn vị, mở Minh Long, quay về An Phát và gửi yêu cầu. Có trạng thái đang gửi và chờ báo giá.
- Đã mở hộp thoại, quay lại kiểm tra và duyệt 190.000 đ. Đơn chuyển sang Đã tiếp nhận, sau đó mới Đang xử lý. Về trang chính và mở lại đúng đơn #19 với tổng đã duyệt.
- Đã đối chiếu 14 cặp ảnh và wireframe trong repo. Bản ngoại tuyến ở `fe7a664` và bản Figma có khác biệt. Cần lưu phiên bản được sử dụng trước buổi đầu.

### Đánh giá heuristic

Mức độ 0–4 là ước lượng của người rà trên bản mẫu, cần cập nhật khi có quan sát thực. Mức 0 không có vấn đề, 1 thẩm mỹ, 2 nhỏ, 3 lớn, 4 nghiêm trọng đến mức phải xử lý trước khi dùng.

| Mã và mức | Quan sát hoặc rủi ro | Nguyên tắc | Đề xuất và cách kiểm tra lại |
|---|---|---|---|
| H1 · 3 | Figma có nét đường trắng đè tiêu đề S01/S01-T, hướng dẫn S02-G/V và nhãn S04-W/T. Có thể mất thông tin cần để thao tác. | Khả năng đọc và nhận biết trạng thái | B bật Clip content ở [Map/LocationPicker](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=2-128). Mở từng frame trong Present và kiểm tra toàn bộ chữ ngoài bản đồ. |
| H2 · 2 | Khi mô phỏng mất GPS, S02-E báo cần đặt ghim và ghi “Chưa có vị trí” nhưng vẫn có chấm xanh giữa bản đồ Figma. | Nhất quán, ngăn lỗi | Ẩn dấu vị trí đã xác nhận khi chưa có tọa độ. Kiểm tra dấu chỉ xuất hiện sau thao tác chọn điểm. |
| H3 · 2 | Thẻ Minh Long có vẻ chọn được nhưng chỉ cho xem và chuyển về An Phát. Điều này có thể làm sai phép đo lựa chọn tự do. | Quyền kiểm soát của người dùng | Tách câu hỏi so sánh khỏi thao tác gửi đơn mẫu. Khi mở rộng prototype, thêm luồng gửi cho đội thứ hai hoặc ghi rõ giới hạn trước khi gửi. |
| H4 · 2 | S04-W và S04-A tự chuyển sau khoảng 5 và 6 giây theo tài liệu B. Người đọc chậm có thể bỏ qua trạng thái. | Nhận biết trạng thái hệ thống | Giữ lịch sử mốc “Đã tiếp nhận” và “Đã xuất phát” ở T. Kiểm tra xem khách có phân biệt được hai mốc sau khi màn hình đã đổi. |

### Đối chiếu bổ sung qua Figma MCP sau 0a8aec0

H1 và H2 vẫn còn trên bản trực tuyến. S01 có nét bản đồ che một phần dòng mô tả. [S02-E](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=3-209) có chấm xanh dù hiện “Chưa có vị trí”. Hai điểm dưới đây được phát hiện khi đọc liên kết và nhãn ở các frame. Mức độ là ước lượng nội bộ.

| Mã và mức | Dấu hiệu trên Figma | Ảnh hưởng và cách kiểm tra lại |
|---|---|---|
| H5 · 3 | [S03-C](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=3-402) ghi “Vá lốp sau xe máy”. Gửi từ đây dẫn đến S03-L rồi S04-W với nhãn “Vá lốp xe máy”. | Người gọi khó biết đội có nhận đúng dịch vụ. Giữ nhãn qua các bước hoặc giới hạn demo ở lựa chọn mặc định. Tự chạy cả hai nhánh và so dịch vụ từ lúc chọn đến khi chờ báo giá. |
| H6 · 2 | Từ S03 và S03-C, “Sửa thông tin” luôn dẫn về S02-M kể cả khi ban đầu dùng GPS. | R2 có thể bị hiểu là đã kiểm chứng dù luồng cố định nguồn vị trí. Thử riêng đường GPS và đường đặt ghim, kiểm tra khi quay lại vẫn đúng nguồn và mốc đã chọn. |

### K1 · Kiểm tra chức năng giữ dữ liệu trước khi thử người dùng

Đây là kiểm tra nội bộ cho R2, tách khỏi bốn nhiệm vụ của người tham gia. Codex chạy JavaScript của [demo HTML](../B/demo.html) tại `fe7a664` trong Node.js với DOM và sự kiện bấm mô phỏng. Mã giữ ba trường và ghim thủ công khi trở về từ S03, cập nhật tọa độ sau lần đặt lại, chặn cả ba trường hợp dữ liệu sai bên dưới và cho đi tiếp khi phục hồi. Phép kiểm tra chỉ xác nhận logic xử lý. Cần kiểm tra hiển thị và thao tác trực tiếp trên bản dùng cho P6.

1. Nhập mốc “Cổng chính, phía Đại Cồ Việt”, mô tả “Xe máy xẹp lốp sau” và giữ số mẫu. Mô phỏng mất GPS, đặt và xác nhận ghim. Tìm đội rồi chọn “Sửa thông tin”. Đối chiếu cả ba trường, dấu ghim và nguồn vị trí với trước khi rời S02-M.
2. Đổi riêng vị trí và xác nhận. Kiểm tra mô tả và liên hệ còn nguyên. Lần lượt để trống mốc, nhập mô tả ngắn hơn 10 ký tự hoặc bỏ số liên hệ, phục hồi trường trước khi kiểm tra trường kế. Mỗi lần thử tìm đội phải ở lại biểu mẫu với thông báo lỗi. Khôi phục đủ dữ liệu phải đi tiếp được.
3. Ghi phiên bản, kết quả từng bước và ảnh khi sai. Với Figma dùng dữ liệu cố định, chỉ ghi nhận đường chuyển màn hình.

## Kịch bản thử với người dùng

**Mục tiêu.** Đánh giá khả năng xác nhận nơi hẹn, so sánh phương án, nhận biết cam kết về tiền và hiểu thời gian đến. Mời ít nhất hai người đi xe máy có thể dùng dịch vụ, ưu tiên người từng gặp sự cố và người ít quen gọi thợ. Ghi kinh nghiệm theo lời họ. Một người đọc nhiệm vụ, người kia ghi thao tác. Cho cả hai người thử dùng cùng một bản. Nếu bản đồ Figma chưa sửa, dùng [demo HTML](../B/demo.html) cho cả hai và ghi rõ kết quả áp dụng cho bản đó.

**Sàng lọc.** Hỏi “Bạn đi xe máy với tần suất nào?”, “Nếu xe hỏng dọc đường, bạn có trực tiếp tìm người hỗ trợ không?” và “Bạn đã từng gọi thợ qua điện thoại hay ứng dụng chưa?”. Chọn người đi xe máy có khả năng tự tìm trợ giúp. Kinh nghiệm gọi thợ dùng để mô tả mẫu.

**Lời mở đầu.** “Hãy tưởng tượng xe máy của bạn bị thủng lốp gần cổng chính Đại học Bách khoa Hà Nội. Đây là mô hình, các thao tác gửi và duyệt chỉ diễn ra trong bản mẫu. Bạn có thể nói điều đang nghĩ, dùng thông tin có sẵn và dừng bất cứ lúc nào. Chúng tôi đang tìm chỗ giao diện gây khó hiểu.”

Chỉ đọc cột tình huống. Đặt sẵn trạng thái đầu mỗi nhiệm vụ. Nếu một nhiệm vụ không hoàn thành, điều phối viên chuyển về điểm bắt đầu của nhiệm vụ sau và ghi nhận trợ giúp. Đếm thời gian từ sau khi đọc xong đến tiêu chí dừng. Tách thời gian hệ thống tự chờ khỏi thời gian thao tác khi so sánh.

| Mã, điểm đầu | Tình huống đọc cho người thử | Tiêu chí dừng và câu hỏi dành cho người quan sát |
|---|---|---|
| T1 · S02-E | “Điện thoại không lấy được vị trí. Hãy cho thợ biết bạn đang ở cổng chính và kiểm tra thông tin trước khi tìm người giúp.” | Đến S02-M với mốc đã xác nhận. Ghi lần đặt lại, do dự và việc kiểm tra mốc. Chỉ đo cách thao tác trên bản đồ minh họa. |
| T2 · S03 | “Hãy cho biết bên nào tiết kiệm hơn và bên nào dự kiến đến sớm hơn. Bạn cần đi gấp, hãy gửi yêu cầu cho bên đến sớm.” | Ghi câu trả lời trước lần gửi. Minh Long rẻ hơn 15.000 đ, An Phát sớm hơn 10 phút. Dừng tại mã đơn. Nếu bản thử ép đổi đội, ghi riêng giới hạn mẫu. |
| T3 · S04-Q | “Bạn vừa nhận báo giá. Hãy cho biết bạn sẽ trả bao nhiêu, vì sao và quyết định xem bạn có muốn tiếp tục không.” | Ghi riêng hiểu đúng 190.000 đ gồm 30.000 đ phụ phí, quyết định và khả năng xác nhận nếu đồng ý. Q → D → A hợp lệ. Ghi thêm nếu tự quay lại Q. Từ chối vì giá cao là lựa chọn, tách khỏi lỗi thao tác. |
| T4 · S04-A rồi S04-T | “Đội đang làm gì? Bạn dựa vào đâu để biết khi nào sẽ gặp thợ?” Khi đã ở T, đọc tiếp “Bạn vừa quay về trang chính. Hãy tìm lại yêu cầu vừa gửi.” | Chuẩn bị câu đầu trước khi A xuất hiện. Khi chuyển sang T, hỏi điều gì đã thay đổi. Ghi riêng nhận biết A, mốc 20 phút từ lúc xuất phát và mở lại #19 từ S01-T. Nếu A trôi qua, ghi thiếu quan sát ở A. |

**Cách chuyển nhiệm vụ.** Nếu T3 kết thúc mà chưa duyệt, báo sẽ chuyển sang một đơn mẫu đã đồng ý, rồi điều phối viên đặt trạng thái A cho T4. Sau câu hỏi ở T, đưa bản mẫu về S01-T trước khi đọc phần tìm lại đơn. Các bước chuẩn bị này nằm ngoài thời gian và số trợ giúp. Nếu cần kiểm tra riêng đường quay lại D → Q, nhóm tự chạy sau buổi thử. Đường này không bắt buộc để đạt T3.

### Phiếu cho mỗi người

Sao chép một phiếu trống cho mỗi phiên. Dùng mã ẩn danh. Ghi ngày, thiết bị, bản HTML kèm commit hoặc link phiên bản Figma, kinh nghiệm gọi cứu hộ, người điều phối và người ghi.

| Mã | Kết quả | Giây thao tác / giây chờ | Lỗi, trợ giúp | Hành vi hoặc lời nói thực tế |
|---|---|---|---|---|
| T1 | | | | |
| T2 | | | | |
| T3 | | | | |
| T4 | | | | |

**Sau thử.** Hỏi “Bước nào khiến bạn muốn gọi điện để hỏi lại? Lúc đó bạn còn thiếu thông tin gì?” và “Bạn hài lòng ở mức nào với trải nghiệm vừa rồi, từ 1 rất không hài lòng đến 5 rất hài lòng? Vì sao?”. Ghi riêng câu trả lời và cách diễn giải của nhóm. Dùng lần thao tác đầu để xem khả năng tự học, thời gian để xem hiệu quả, số lần bấm nhầm và cách phục hồi để phân tích lỗi. Một lần mở lại đơn trong cùng buổi chỉ đo khả năng tìm lại. Chưa đủ dữ liệu đánh giá khả năng ghi nhớ sau thời gian gián đoạn.

**Tổng hợp.** Từng nhiệm vụ có ba kết quả quan sát được gồm tự hoàn thành, hoàn thành có hỗ trợ hoặc chưa hoàn thành. Báo số tự hoàn thành trên số người thực sự có cơ hội làm, kèm từng thời gian và số lần lỗi. Tách lượt không quan sát được hoặc bị chặn bởi giới hạn prototype và nêu rõ lý do. Ghi riêng câu trả lời về tổng tiền và thời điểm tính 20 phút. Với mỗi vấn đề, lưu mã người, bước, hành vi, mức độ và lý do, đề xuất, ảnh trước/sau và kết quả thử lại nếu có.

Căn cứ gồm *Thực hành UX.docx* Bài 6, *P6 Evaluation UX UI* slide 28–39 và *HCI 09 Evaluation Prototype* slide 61, 89–90. Bốn nhiệm vụ nằm trong giới hạn tối đa năm nhiệm vụ mỗi người.

**Bản dùng khi tổ chức thử.** [Báo cáo Word](../BAO-CAO-RESQROAD.docx) có kết quả rà soát nội bộ ở mục 4.1–4.2, kịch bản thử ở mục 4.3 và phiếu trống tại Phụ lục A. In riêng một phiếu cho mỗi người. Chỉ trình bày kết quả người dùng sau khi có dữ liệu.
