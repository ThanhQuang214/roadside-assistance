# ResQRoad · Lời thuyết trình cho hai người

Dùng [bản A gồm 18 slide](ResQRoad-P1-P6.pptx). A mở câu chuyện và giải thích phạm vi ở slide 1–8. B trình bày điều hướng và chạy demo ở slide 9–13. A trở lại ở slide 14–15 để kết luận. Giữ slide 15 trên màn hình khi mời đặt câu hỏi. Chỉ mở slide 16–18 khi cần.

**Chuẩn bị trước buổi nói.** B mở sẵn [prototype từ S01](https://www.figma.com/proto/qpgIuNJpbUiclOk7iQfGLV/ResQRoad?page-id=0%3A1&node-id=3-4&starting-point-node-id=3%3A4&scaling=scale-down), [demo HTML cục bộ](../B/demo.html) và [lưới sơ đồ Figma](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-2). Dự phòng bằng [bộ luồng ngoại tuyến](luong/index.html). Thử đường dẫn ở slide 10 trong chế độ trình chiếu. Slide 11 dẫn đến UI Kit, chỉ mở khi cần giải thích thành phần. Các chỉ dẫn in nghiêng dành cho người thao tác. Tên nút dưới đây theo HTML. Figma dùng dữ liệu cố định.

## A · Từ một lần hỏng xe đến đơn cứu hộ

### Slide 1 · ResQRoad

“Nếu đang trên đường về nhà buổi tối mà xe bị thủng lốp, thầy và các bạn sẽ gọi cho ai? Giả sử đã có người nhận lời, làm sao mình biết họ sẽ đến đúng chỗ và mình cần trả bao nhiêu? Nhóm em sẽ đi từ hai câu hỏi đó đến một đơn cứu hộ mẫu.”

### Slide 2 · Khi tiệm sửa xe đã đóng cửa

“Trong phóng sự về đội SOS Bà Điểm của Báo Tin tức và Dân tộc, một người đi làm về bị nổ lốp, phải dắt xe cho đến khi có người đi đường giúp gọi đội SOS. Nếu hôm đó không gặp người giúp, người lái sẽ tìm ai còn nhận việc bằng cách nào?”

*Dừng một nhịp.* “Đây là một trường hợp báo chí ghi nhận. Nhóm em vẫn cần ba cuộc phỏng vấn để tìm hiểu người đi xe xử lý ra sao trong hoàn cảnh của họ.”

### Slide 3 · Người lái biết giá ở bước nào?

“Theo quy trình ZuttoRide công bố, khách chọn sự cố và xác định vị trí để tổng đài điều phối. Với Hello Thợ, khách mô tả qua điện thoại rồi thợ đến kiểm tra và báo giá. Khi thiết kế ResQRoad, nhóm em đặt thêm một câu hỏi. Nếu giá thay đổi sau khi chọn đội, khách sẽ thấy khoản chênh lệch và quyết định ở đâu?”

### Slide 4 · Mai hẹn thợ ở cổng nào?

*Chỉ vào cột “Hẹn chỗ”, sau đó sang “Xác nhận” và ảnh điểm hẹn bên trái. Khi cần phóng to, mở [chân dung](nguoi-dung/persona-mai.png) hoặc [hành trình của Mai](nguoi-dung/hanh-trinh-mai.png).*

“Mai và Nam là hai chân dung giả định của nhóm em. Nếu gọi điện, Mai có thể đọc tên trường nhưng thợ vẫn đến nhầm cổng. Điểm dễ nhầm nằm ở bước hẹn chỗ. Vì vậy, khi điện thoại chưa cho phép định vị, Mai có thể đặt ghim, xem lại tên cổng và sửa trước khi tìm đội. Khi thử bản mẫu, nhóm sẽ quan sát xem người dùng có tự phát hiện ghim sai hay không.”

### Slide 5 · Nam có nên trả thêm để thợ đến sớm?

*Đối chiếu cột “Nhận báo giá” với “Theo dõi”. Chỉ thẻ đơn #19 khi nói về việc mở lại đơn. Khi cần phóng to, mở [chân dung](nguoi-dung/persona-nam.png) hoặc [hành trình của Nam](nguoi-dung/hanh-trinh-nam.png).*

“Nam đang vội. Khi gọi từng nơi, anh phải nhớ cả giá lẫn thời gian chờ. Đặt hai đội cạnh nhau, Nam thấy An Phát đắt hơn 15.000 đồng nhưng dự kiến đến sớm hơn 10 phút. Sau khi gửi đơn, anh còn hai câu hỏi. Tổng tiền có thay đổi không? Và khi thấy ‘Đã tiếp nhận’, anh đã nên bắt đầu tính 20 phút chưa?”

### Slide 6 · Chọn phạm vi MVP

*Chỉ theo hàng đầu của bảng, từ trái sang phải.* “Với Mai, mục tiêu là hẹn đúng chỗ. Việc cô làm là kiểm tra vị trí. Chi tiết giao diện giúp cô làm được việc đó là nút đặt lại ghim. Cũng theo cách này, nhóm chọn những việc Nam cần làm tiếp theo, từ so sánh đội, gửi yêu cầu đến duyệt giá và theo dõi. Bản mẫu mô phỏng phản hồi của công ty. Thanh toán và đánh giá sau dịch vụ nằm ngoài phạm vi này.”

### Slide 7 · Khi nào coi như đã gửi xong?

*Theo [task flow, Hình 2.2](so-do/02-task-flow.png) từ S01 đến S04-W. Mở [T01](luong/anh/T01.png) nếu cần xem từng màn hình. Dừng ở mã #19.*

“Giả sử vị trí đã đúng. Người lái mở biểu mẫu, kiểm tra sự cố, chọn An Phát và gửi một lần. Khi thấy mã #19, người lái biết yêu cầu đã được gửi. Đến đây nhiệm vụ gửi đã xong. Công ty vẫn chưa báo tổng tiền.”

### Slide 8 · Khi phải quay lại

*Trên [user flow, Hình 2.3](so-do/03-user-flow.png) hoặc [U01 tổng quan](luong/anh/U01.png), chỉ hai vòng quay lại.*

“Ở vòng đầu, Mai đặt lại ghim nếu thấy sai cổng. Ở vòng sau, Nam đóng hộp thoại để xem lại phụ phí mà vẫn giữ đơn #19. Nét liền là thao tác của khách, nét đứt là phản hồi tự động trong bản mẫu.”

**A chuyển cho B.** “Nếu Nam về trang chính trong lúc chờ, anh tìm lại đơn ấy ở đâu?”

## B · Từ sơ đồ đến thao tác trên bản mẫu

### Slide 9 · Hai lối vào từ trang chính

*Chỉ hai nhánh trên [sitemap](so-do/04-sitemap.png).*

“Nam có thể mở thẳng thẻ đơn #19 để xem tiến độ. Còn nếu bắt đầu một yêu cầu mới, anh chọn ‘Gọi cứu hộ ngay’. Em sẽ đi từ lối thứ hai, rồi quay về đây để mở lại đúng đơn vừa gửi.”

### Slide 10 · Kiểm tra điểm hẹn trên bản mẫu

*Chuyển sang bản mẫu. Nếu cần giải thích nhánh đặt lại ghim, chọn U02 trong [danh sách](luong/index.html).*

“Đây là chỗ Mai có thể phát hiện sai cổng. Khi chưa có vị trí, Mai chọn đặt ghim rồi chạm vào bản đồ. Trước khi xác nhận, Mai đã chọn một điểm nhưng vẫn có thể đổi ý.” *Chỉ nút Đặt lại.* “Nếu mốc sai, Mai đặt lại. Khi xác nhận, cô thấy điểm hẹn trên biểu mẫu và có thể tìm đội.”

**Chuyển sang cửa sổ demo tại S01.** “Bây giờ em sẽ thử đặt sai một lần rồi sửa ngay trên bản mẫu.” *Nêu rõ đang dùng Figma hay HTML. Chọn Gọi cứu hộ ngay → Mất GPS → Đặt ghim → chạm bản đồ → Đặt lại → chọn lại → Xác nhận điểm. Chỉ mốc trên biểu mẫu rồi chọn Tìm cứu hộ. Với Figma, giải thích rằng thao tác chuyển giữa các điểm mẫu cố định.*

### Slide 11 · So sánh rồi gửi một lần

*Từ đây đến hết slide 13, ưu tiên chạy liên tục trên cửa sổ demo. Các slide tương ứng là hình dừng nếu cần giải thích. Ở S03, chỉ cùng vị trí của giá và thời gian trên hai thẻ.*

“Minh Long rẻ hơn 15.000 đồng theo ước tính. An Phát dự kiến đến sớm hơn 10 phút. Từ khung phác thảo sang giao diện màu, nhóm giữ hai thông tin này cùng vị trí để Nam dễ đối chiếu. Viền xanh và dấu chọn cho biết yêu cầu sẽ gửi cho ai.”

*Chọn An Phát → Gửi yêu cầu một lần. Chỉ mã #19 ngay khi hiện.* “Trong bản mẫu, Minh Long dùng để so sánh. Chỉ nhánh An Phát đi tiếp. Đây là mã đơn mình đã thấy ở cuối task flow.”

### Slide 12 · Nam đồng ý trả bao nhiêu?

*Chờ báo giá S04-Q. Chọn Duyệt giá 190.000 đ → Quay lại.*

“Lúc chọn đội, Nam thấy 160.000 đồng. Bây giờ có thêm 30.000 đồng phụ phí. Em vừa quay lại để kiểm tra khoản này. Đơn #19 vẫn còn và Nam chưa đồng ý trả tiền.”

*Mở lại hộp thoại. Chỉ tổng tiền trước khi bấm.* “Số tiền Nam sắp duyệt là 190.000 đồng.” *Chọn Đồng ý giá và đọc ngay trạng thái tiếp theo.*

### Slide 13 · Bắt đầu tính 20 phút

“Đã tiếp nhận. Lúc này đội chưa đi.” *Chờ S04-T, chỉ dòng Đội đã lên đường.* “Bây giờ mới bắt đầu tính 20 phút dự kiến. Nếu Nam quay về trang chính…” *Chọn Về trang chính → Xem đơn #19.* “…anh vẫn xem được đúng đơn này mà không phải gửi lại.”

**B chuyển cho A.** “Em vừa làm theo một kịch bản đã biết trước. Nếu không có người hướng dẫn, người lái có tự nhận ra hai mốc này không?”

## A · Điều nhóm đã thấy và điều cần kiểm chứng

### Slide 14 · Nhóm tự rà bản Figma

“Đó là điều nhóm em cần thử với người dùng. Khi tự rà bản Figma, nhóm thấy nét đường tràn ra che chữ và chấm vị trí vẫn hiện khi màn hình báo chưa có vị trí. Với Mai, hai tín hiệu đó có thể khiến cô tưởng ứng dụng đã biết mình ở đâu. Nhóm đề xuất giới hạn nét đường trong bản đồ và chỉ hiện chấm khi có vị trí.”

*Chỉ hai hàng cuối.* “Nhóm cũng cần kiểm tra tên dịch vụ sau khi gửi và nguồn vị trí khi quay lại sửa. Đây là các điểm ghi nhận ở lần rà nội bộ.” *Nếu demo khác phiên bản, nêu rõ sự khác biệt. Chỉ xác nhận đã sửa khi có bằng chứng kiểm tra lại.*

### Slide 15 · Kết thúc

“Nhóm em dự kiến mời ít nhất hai người đi xe máy thử cùng một phiên bản. Mỗi người sẽ đặt ghim, so sánh và gửi yêu cầu, xem báo giá rồi tìm lại đơn. Nhóm sẽ ghi việc họ tự làm được, thời gian, lỗi và lần cần hỗ trợ.”

“Quay lại câu chuyện của Mai và Nam, nhóm muốn biết ba điều. Người lái có hẹn đúng cổng, biết mình đồng ý trả bao nhiêu và biết lúc nào bắt đầu chờ 20 phút không? Nhóm em xin cảm ơn và mời thầy cùng các bạn đặt câu hỏi.”

## Khi cần xem từng thao tác

- Slide 11. Mở [U04](luong/index.html#U04) để giải thích trường hợp thiếu thông tin và lý do chỉ gửi được qua An Phát. [T05](luong/index.html#T05) minh họa cách giữ dữ liệu khi sửa vị trí trên HTML.
- Slide 12. Mở [U05](luong/index.html#U05) để chỉ nhánh quay lại xem phụ phí và [T03](luong/index.html#T03) để đối chiếu giá ước tính với tổng cần duyệt.
- Slide 13. Mở [T04](luong/index.html#T04) để chỉ lúc bắt đầu tính 20 phút và cách tìm lại mã #19.
- Nếu được hỏi cách vẽ, giải thích nhóm dùng Codex hỗ trợ chuyển các bước đã đối chiếu với ca sử dụng, ảnh màn hình và HTML thành SVG rồi xuất PNG bằng trình duyệt. Bản Figma riêng dùng chữ, khối và mũi tên chỉnh sửa được, kèm ảnh màn hình của nhóm. Bốn ảnh gốc đang chèn ở Chương 2 và PowerPoint được dựng riêng bằng ReportLab.

## Nếu demo gặp trục trặc

- **Figma không tải hoặc bản đồ che chữ.** B nói “Em chuyển sang bản HTML chạy trên máy để minh họa cùng tình huống. Phản hồi của công ty được mô phỏng.” Mở [HTML](../B/demo.html) và chọn Mất GPS nếu cần vào thẳng nhánh của Mai.
- **Trạng thái chuyển quá nhanh.** Dừng ở slide 13, chỉ [Đã tiếp nhận](../B/anh/S04-A.png) trước rồi đến [Đội đã lên đường](../B/anh/S04-T.png). Nếu bỏ lỡ mã đơn, dùng [Chờ báo giá](../B/anh/S04-W.png).
- **Cả hai bản không chạy.** B nói “Em xin dùng ảnh chụp để minh họa từng bước.” Dùng slide 10–13 theo thứ tự, kết bằng thẻ #19 trên [trang chính](../B/anh/S01-T.png). Chuyển cho A ở slide 14.

## Hỏi đáp · Chỉ mở phần liên quan

### Slide 16 · A giải thích HTA, B bổ sung điều hướng

**Vì sao cần HTA khi đã có hai luồng?** “HTA chia mục tiêu gọi cứu hộ thành những việc nhỏ và cho biết khi nào cần làm lại. Chẳng hạn, sai cổng thì quay lại đặt ghim. Task flow chỉ đi một đường đến mã đơn. User flow cho thấy người lái có thể rẽ nhánh ở đâu.”

**Vì sao duyệt giá bằng hộp thoại?** *B trở về slide 9 hoặc mở [U03](luong/anh/U03.png).* “Khách đang xem đơn #19. Hộp thoại nhắc lại tổng tiền ngay tại đơn đó. Đóng hộp thoại đưa khách từ S04-D về S04-Q để kiểm tra giá. Khi đội đã đi, thẻ S01-T mở lại S04-T.”

### Slide 17 · A nối nhu cầu với use case và phép thử

**Làm sao biết một yêu cầu có ích?** “Mai cần hẹn đúng cổng, nên US1 dẫn đến R1 trong UC03. Ở T1, nhóm sẽ quan sát xem người thử có tự đặt và xác nhận đúng điểm hẹn khi thiếu GPS hay không. K1 kiểm tra logic giữ dữ liệu trên HTML, không tính vào kết quả thử với người dùng.”

**Ai quyết định ở mỗi bước?** “UC14 trả về các lựa chọn. Trong UC03, khách chọn đội, gửi và nhận mã. Ở UC09, công ty báo giá tại bước 3, khách duyệt tại bước 4 và công ty báo xuất phát tại bước 5. Khách theo dõi qua UC04. T2 kiểm tra so sánh và gửi, T3 kiểm tra cách hiểu tổng tiền, T4 kiểm tra mốc xuất phát và tìm lại đơn.”

**Nếu người thử không chọn An Phát hoặc từ chối giá?** “Nhóm ghi riêng cách họ so sánh và giới hạn nhánh gửi của bản mẫu. Nếu họ hiểu đúng tổng nhưng thấy giá cao, đó là quyết định của họ. Để thử tiếp T4, nhóm báo trước và chuyển sang một đơn mẫu đã duyệt.”

### Slide 18 · Hai người giải thích cách dùng AI

**A nói về phân tích.** “Nhóm dùng Codex để phác thảo hành trình từ đề thực hành, nguồn công khai và đặc tả nghiệp vụ. Nhóm đối chiếu từng yêu cầu với use case. Mai và Nam vẫn là hai chân dung giả định.”

**B nói về bản mẫu.** “Theo nhật ký nhóm, Codex hỗ trợ dựng thành phần từ UI Kit M4 và nối các màn hình S01–S04 qua Figma MCP. Khi xem ảnh và chạy thử các nhánh, nhóm phát hiện lỗi bản đồ. Với HTML, nhóm kiểm tra dữ liệu khi quay lại biểu mẫu. Kết quả kiểm tra đó chỉ áp dụng cho HTML.”

## Tài liệu để tra khi tập nói

- **Tình huống và giả định** · [P1, M1–M3](P1-NGUON.md), [P2, hành trình Mai và Nam](P2-HANH-TRINH.md), [báo cáo, mục 1.4–1.5](../BAO-CAO-RESQROAD.docx).
- **Phạm vi và luồng** · [Báo cáo, mục 2.2 và Hình 2.2–2.3](../BAO-CAO-RESQROAD.docx), [P3–P4, US1–US7 và danh mục màn hình](P3-P4-MVP-LUONG.md), [bộ mười sơ đồ và cách trình chiếu](luong/README.md). T01 là sơ đồ tác vụ, T1 là nhiệm vụ thử.
- **Bản mẫu và đánh giá** · [Thiết kế và nhật ký của B](../B/THIET-KE.md), [P6, H1–H6, K1 và T1–T4](P6-DANH-GIA.md), [báo cáo, mục 4.3](../BAO-CAO-RESQROAD.docx). Nguồn theo từng slide có trong Notes.
