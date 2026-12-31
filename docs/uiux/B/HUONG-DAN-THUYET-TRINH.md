# ResQRoad · Kịch bản một người thuyết trình

Mở [PowerPoint dùng để trình bày](ResQRoad-Thuyet-trinh.pptx). Dùng bản này thay cho việc mở lần lượt bản A và bản B cũ. Thời lượng gợi ý 9 phút 35 giây, chưa tính hỏi đáp. Phần chính dừng ở slide 16. Các slide 17–19 đã ẩn để không tự chạy khi kết thúc.

## Cập nhật lần cuối

1. **Bìa.** Nếu lớp yêu cầu, thêm tên thành viên, mã sinh viên và lớp dưới tên học phần. Không dùng tên Mai và Nam làm tên thành viên, đây là hai chân dung giả định.
2. **Ảnh Figma.** Trong file thiết kế, chọn cả khung bằng tên frame, chọn Export → PNG → 2x. Ưu tiên S04-D ở slide 12 (ảnh bên phải trong cặp ảnh điện thoại). Chuột phải vào ảnh → Change Picture → From a File. Kiểm tra hai nút nhỏ mới và bỏ ghi chú “trước khi nhóm thu gọn…” ở chân slide sau khi thay. Slide 11 dùng S03 wireframe bên trái và hi-fi bên phải. Slide 10 dùng ảnh HTML của S02-G. Slide 13 dùng S04-A và S04-T. Nếu thay ảnh HTML bằng Figma, sửa nguồn ở chân slide và Notes. Giữ khung đúng tỷ lệ. Gửi ảnh cập nhật cho người ghép Word.
3. **Liên kết.** Trong chế độ trình chiếu, bấm hình sơ đồ ở slide 7 hoặc 8, liên kết prototype ở slide 10 và UI Kit ở slide 11. Thử trên tài khoản sẽ trình chiếu. Nếu UI Kit đã đổi ID, chọn khung gốc trong Figma, sao chép liên kết đến vùng chọn rồi sửa hyperlink trên slide 11 bằng Ctrl+K.
4. **Bằng chứng.** Nếu đã phỏng vấn, cập nhật slide 2–5 bằng số người, cách thu thập và phát hiện có căn cứ. Đề cần ít nhất 3 cuộc phỏng vấn và ít nhất 2 người kiểm thử. Dùng [phiếu thực địa](../A/PHIEU-THUC-DIA.md). Khi có kết quả P6, giữ slide 14 làm mốc rà nội bộ, đổi slide 15 thành kết quả T1–T4 với số người tự làm được trên tổng số, lỗi, mức độ và cách sửa. Cập nhật slide 16, lời nói và báo cáo tương ứng. Nếu chưa có dữ liệu, giữ nguyên nhãn kế hoạch.
5. **Trình chiếu.** Mở PowerPoint trên máy tính, bật Slide Show → Use Presenter View nếu có hai màn hình. Bấm F5. Với một màn hình, mở tài liệu này trên điện thoại hoặc in trước. Không chia sẻ màn hình có ghi chú cá nhân.

## Tập demo

Mở sẵn [S01](https://www.figma.com/proto/qpgIuNJpbUiclOk7iQfGLV/ResQRoad?page-id=0%3A1&node-id=3-4&starting-point-node-id=3%3A4&scaling=scale-down), [UI Kit](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=20-406) và [10 sơ đồ](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-2). Khi không có mạng, mở [demo HTML](demo.html) và [trình xem sơ đồ](../A/luong/index.html) từ thư mục repo trên máy. Khi mang sang máy khác, chép cả thư mục docs/uiux để giữ các liên kết tương đối.

**Cách chuyển màn hình.** Từ slide 10 dùng Alt+Tab sang prototype. Nói liền phần 10–13. Ghi nhớ bốn từ “ghim, đội, giá, giờ” vì khi ở Figma bạn không thấy ghi chú PowerPoint của từng slide. Đơn tự chuyển sau khoảng 1,2 giây đang gửi, 5 giây chờ báo giá và 6 giây chờ đội xuất phát. Nói xong phần so sánh mới bấm gửi. Nếu chạy chậm hoặc mất mạng, nói “Em xin dùng ảnh cùng kịch bản để minh họa từng bước”, rồi chiếu lần lượt 10–13. Khi demo xong, chuyển về cửa sổ trình chiếu, gõ 14 rồi Enter.

**Nếu chỉ có 5 phút.** Dành 1 phút cho vấn đề và Mai/Nam, 1 phút cho MVP và sơ đồ, 2 phút cho demo, 1 phút cho rà soát, kiểm thử và kết luận. Chuyển nhanh bằng số slide rồi Enter. Tập một lần có mạng và một lần chỉ dùng slide.

## Lời nói theo từng slide

### 1. ResQRoad · 0:00–0:25

Chào thầy và các bạn. Nếu xe bị thủng lốp lúc tối muộn ở một đoạn đường lạ, mọi người sẽ gọi cho ai? Và sau khi gọi, làm sao biết thợ sẽ đến đúng chỗ, với mức giá mình đã đồng ý? Em xin trình bày cách nhóm em thiết kế ResQRoad qua một đơn cứu hộ xe máy.

*Thao tác.* Dừng một nhịp sau câu hỏi. Chưa mở demo.

### 2. Khi tiệm sửa xe đã đóng cửa · 0:25–0:55

Phóng sự về đội SOS Bà Điểm kể lại trường hợp một người đi làm về bị nổ lốp. Các tiệm đã đóng cửa nên người này phải dắt xe, đến khi có người qua đường giúp gọi đội cứu hộ. Từ đây nhóm đặt vấn đề: nếu người lái không có ai hỗ trợ, họ tìm được đội nào còn nhận việc bằng cách nào?

*Thao tác.* Đây là một trường hợp trên báo. Không suy rộng thành tỷ lệ người gặp khó khăn.

### 3. Người lái biết giá ở bước nào? · 0:55–1:30

Nhóm đọc quy trình do hai dịch vụ công bố. Với ZuttoRide, khách chọn sự cố và xác định vị trí để tổng đài điều phối. Với Hello Thợ, khách mô tả qua điện thoại rồi thợ đến kiểm tra và báo giá. Nhóm em muốn thử một cách khác cho tình huống vá lốp: khách xem khoản chênh lệch và xác nhận tổng tiền trước khi đội xuất phát.

*Thao tác.* Chỉ vào hai cách tiếp nhận. Nếu được hỏi, phương án gián tiếp là nhờ người qua đường liên hệ đội hỗ trợ.

### 4. Mai hẹn thợ ở cổng nào? · 1:30–2:05

Nhóm xây dựng hai chân dung giả định để thiết kế kịch bản. Mai biết mình đang ở một trường đại học nhưng trường có nhiều cổng. Nếu cô chỉ đọc tên trường thì thợ vẫn có thể đến nhầm. Vì vậy, trước khi tìm đội, Mai cần xem được cả ghim và mốc địa chỉ, rồi đặt lại nếu thấy sai.

*Thao tác.* Chỉ bước hẹn chỗ và xác nhận trên hành trình. Chưa có biên bản phỏng vấn để xác thực chân dung.

### 5. Nam chọn đội nào? · 2:05–2:40

Nam đang vội nên anh quan tâm cả giá lẫn thời gian chờ. Nếu gọi lần lượt từng nơi, anh phải nhớ nhiều con số. Khi đặt hai đơn vị cạnh nhau, Nam có thể cân nhắc trả thêm 15.000 đồng theo giá ước tính để đội đến sớm hơn 10 phút. Sau khi gửi đơn, anh vẫn cần biết giá cuối cùng và lúc nào đội thực sự lên đường.

*Thao tác.* Chỉ vào bước báo giá và theo dõi. Nối hai nhu cầu của Mai và Nam sang phạm vi sản phẩm.

### 6. Phạm vi MVP · 2:40–3:25

MVP là phiên bản tối thiểu đủ để người lái hoàn thành việc gọi cứu hộ. Nhóm chuyển nhu cầu thành bảy câu chuyện người dùng. Ví dụ, khi GPS không hoạt động, Mai muốn tự chọn điểm hẹn để thợ tìm được cô. Từ đó nhóm đưa thao tác đặt lại ghim vào bản mẫu. Các bước tiếp theo là chọn đội, gửi một lần, duyệt giá và theo dõi. Thanh toán và đánh giá dịch vụ để sau.

*Thao tác.* Đọc ngang một hàng của story map. Nêu lý do ưu tiên những bước mà thiếu chúng khách không thể gửi đúng yêu cầu hoặc quyết định về giá.

### 7. Task flow · 3:25–3:55

Đây là đường đi để hoàn thành một nhiệm vụ. Giả sử vị trí đã đúng, khách kiểm tra sự cố, chọn An Phát và gửi yêu cầu. Nút gửi tạm khóa để tránh gửi hai lần. Khi mã đơn 19 xuất hiện, nhiệm vụ gửi đã hoàn tất. Lúc này công ty vẫn chưa báo tổng tiền.

*Thao tác.* Lần theo sơ đồ đến S04-W rồi dừng. Có thể bấm hình để mở bảng sơ đồ của nhóm.

### 8. User flow · 3:55–4:30

Khi xét cả những lựa chọn và nhánh quay lại, nhóm dùng user flow. Mai có thể đặt lại ghim nếu thấy sai cổng. Nam có thể đóng hộp thoại để kiểm tra phụ phí mà vẫn giữ đơn. Nét liền thể hiện thao tác của khách, nét đứt là phản hồi tự động mô phỏng công ty. Nếu về trang chính, Nam tìm lại đơn ở đâu?

*Thao tác.* Chỉ hai vòng quay lại. Không cần đọc mã từng màn hình.

### 9. Hai lối vào từ trang chính · 4:30–4:55

Sơ đồ này cho biết các màn hình được tổ chức ra sao. Khách muốn tạo yêu cầu thì chọn Gọi cứu hộ ngay. Khi đã có đơn đang theo dõi, khách mở thẻ đơn để xem tiến độ. Em sẽ đi từ lối tạo mới rồi quay về mở lại đơn vừa gửi.

*Thao tác.* Chuyển sang slide 10. Chuẩn bị Alt+Tab tới S01.

### 10. Đặt ghim khi mất GPS · 4:55–5:45

Em xin chạy thử tình huống xe máy bị thủng lốp sau. Phản hồi của công ty trong bản mẫu là mô phỏng. Giả sử điện thoại không lấy được vị trí. Em chọn điểm trên bản đồ và đọc lại mốc cổng chính. Nếu sai cổng, em có thể đặt lại. Khi đã đúng, em xác nhận và kiểm tra lại biểu mẫu trước khi tìm đội.

*Thao tác.* S01 → Gọi cứu hộ ngay → Mất GPS → Đặt ghim → chạm bản đồ → Đặt lại → chọn lại → Xác nhận điểm → Tìm cứu hộ. Giữ cửa sổ demo cho đến hết phần 13.

### 11. So sánh và gửi yêu cầu · 5:45–6:35

Ở bản phác thảo, nhóm đặt giá và thời gian cùng vị trí trên mỗi thẻ. Sang giao diện chi tiết, viền xanh và dấu chọn cho biết đội nào sẽ nhận yêu cầu. Các nút và thẻ dùng chung thành phần trong UI Kit. Minh Long có giá 145.000 đồng và dự kiến 30 phút. An Phát là 160.000 đồng và 20 phút. Vì đang vội, em chọn An Phát.

*Thao tác.* Nói xong mới nhấn Gửi yêu cầu. Chỉ mã #19 khi chờ báo giá. Bản mẫu chỉ gửi qua An Phát. Nếu cần minh họa UI Kit, quay lại slide 11 sau demo.

### 12. Duyệt tổng tiền · 6:35–7:15

Bây giờ công ty đã báo giá. Giá ước tính ban đầu là 160.000 đồng. Thêm 30.000 đồng phụ phí nên tổng cần duyệt là 190.000 đồng. Em mở hộp thoại rồi quay lại để kiểm tra. Đơn 19 vẫn còn và em chưa đồng ý. Sau khi xem lại, em mới xác nhận tổng này.

*Thao tác.* S04-Q → Duyệt giá → Quay lại → Duyệt giá. Chỉ nhấn Đồng ý giá khi sẵn sàng nói ngay câu đầu của phần 13.

### 13. Theo dõi và mở lại đơn · 7:15–7:50

Đội đã nhận đơn nhưng chưa xuất phát. Bây giờ màn hình báo đội đã lên đường, đây mới là lúc bắt đầu tính 20 phút dự kiến. Em quay về trang chính và mở lại thẻ đơn 19. Khách vẫn theo dõi được yêu cầu cũ mà không phải gửi lại. Liệu người dùng có nhận ra hai thời điểm này nếu không được hướng dẫn?

*Thao tác.* Đợi khoảng 6 giây ở S04-A. Sang S04-T → Về trang chính → Xem đơn #19. Alt+Tab về PowerPoint, gõ 14 rồi Enter trong chế độ trình chiếu.

### 14. Rà soát nội bộ · 7:50–8:25

Ở lần rà soát trước, nhóm thấy có nét đường che chữ và có lúc chấm vị trí vẫn xuất hiện khi ứng dụng báo thiếu GPS. Hai tín hiệu này có thể khiến khách hiểu nhầm. Nhóm cũng đối chiếu tên dịch vụ sau khi gửi và nguồn vị trí khi quay lại. Sau khi chỉnh hai nút trong hộp thoại, nhóm đã chạy lại các luồng. Đây là kiểm tra chức năng của nhóm.

*Thao tác.* Chỉ hai vấn đề nổi bật. Không khẳng định cả bốn đã hết chỉ vì bấm qua được các màn hình.

### 15. Kế hoạch kiểm thử · 8:25–9:10

Nhóm dự kiến mời ít nhất hai người đi xe máy thử cùng một phiên bản. Mỗi người sẽ đặt điểm hẹn, chọn đội, giải thích báo giá và tìm lại đơn. Nhóm ghi thời gian, lỗi và số lần cần trợ giúp. Ví dụ, nếu một người hiểu đúng tổng 190.000 đồng nhưng không muốn trả vì thấy đắt, nhóm ghi nhận đó là lựa chọn của họ.

*Thao tác.* Chỉ hàng T3. Tách việc hiểu đúng giá khỏi quyết định mua. Nếu người thử dừng, xin chuyển sang đơn đã duyệt để làm T4.

### 16. Kết luận · 9:10–9:35

Quay lại câu hỏi lúc đầu, với Mai, điều quan trọng là thợ tìm đúng cổng. Với Nam, đó là biết mình đồng ý trả bao nhiêu và khi nào bắt đầu tính thời gian chờ. Nhóm đã có bản mẫu để kiểm tra những quyết định này. Bước tiếp theo là quan sát người dùng thật. Em xin cảm ơn thầy và các bạn. Em xin nhận câu hỏi.

*Thao tác.* Dừng ở slide 16. Ba slide sau dùng khi có câu hỏi.

### 17. HTA và điều hướng · Hỏi đáp

HTA chia mục tiêu gọi cứu hộ thành các việc nhỏ và nêu điều kiện cần làm lại. Task flow mô tả một đường hoàn thành nhiệm vụ. User flow cho thấy lựa chọn và nhánh lỗi. Sitemap cho biết màn hình nằm ở đâu. Ví dụ, đặt lại ghim là một nhánh của bước xác định vị trí.

*Thao tác.* Mở khi thầy hỏi vì sao cần nhiều loại sơ đồ.

### 18. Từ nhu cầu đến phép thử · Hỏi đáp

Ví dụ, Mai cần hẹn đúng cổng nên nhóm đưa yêu cầu xác nhận ghim vào UC03 và kiểm tra bằng nhiệm vụ T1. Với báo giá, công ty báo tổng ở bước 3 của UC09, khách duyệt ở bước 4 và đội xuất phát ở bước 5. Khách theo dõi qua UC04. K1 chỉ kiểm tra giữ dữ liệu trên HTML.

*Thao tác.* Chọn một hàng để giải thích. Phân biệt T01 là mã sơ đồ, T1 là nhiệm vụ thử.

### 19. Cách nhóm dùng AI · Hỏi đáp

Nhóm dùng Codex để phác thảo hành trình, dựng thành phần trên Figma và nối màn hình dựa trên đặc tả. Khi chỉnh kích thước nút bằng AI trong Figma, nhóm phát hiện cả hai nút xác nhận và quay lại không bấm được. Nhóm kiểm tra lại đích của từng nút rồi chạy thử cả hai nhánh. Dữ liệu người dùng vẫn phải do nhóm thu thập.

*Thao tác.* Nếu được hỏi về prompt, mở THIET-KE.md. Nêu rõ đầu vào, đầu ra, lỗi phát hiện và việc tự kiểm tra.

## Câu hỏi dễ gặp

**Vì sao dùng lại đề tài môn trước?** Hệ thống cũ cung cấp nghiệp vụ, trạng thái và giá mẫu. Bài UX/UI tập trung vào cách người lái xác nhận điểm hẹn, hiểu giá và theo dõi đội. Nhóm kế thừa bộ thành phần M4 và xây bản mẫu riêng để thử các quyết định đó.

**Wireframe, UI Kit, hi-fi và prototype khác nhau thế nào?** Dùng S03 để giải thích. Wireframe xác định vị trí giá và thời gian. UI Kit cung cấp kiểu chữ, nút và thẻ. Hi-fi cho thấy màu, nội dung và dấu chọn cụ thể. Prototype cho phép chọn và chuyển bước.

**Vì sao khách không thể gửi qua Minh Long?** Đơn mẫu 19 chỉ mô phỏng phản hồi của An Phát. Hỏi so sánh trước khi gửi. Ghi riêng giới hạn nếu người thử muốn chọn Minh Long.

**Đã chứng minh giao diện tốt hơn chưa?** Nhóm đã chạy thử luồng và rà soát giao diện. Để đánh giá mức cải thiện phải quan sát người dùng và có dữ liệu đối chiếu phù hợp. Xem [kế hoạch đánh giá](../A/P6-DANH-GIA.md).

**Nếu thầy yêu cầu nguồn hoặc prompt?** Mở [nguồn P1](../A/P1-NGUON.md), [yêu cầu và luồng](../A/P3-P4-MVP-LUONG.md), [nhật ký AI](THIET-KE.md) và [báo cáo](../BAO-CAO-RESQROAD.docx). Khi cần mở một phụ lục ẩn, chọn See All Slides trong trình chiếu và bấm trang tương ứng. Quay về 16 khi trả lời xong.
