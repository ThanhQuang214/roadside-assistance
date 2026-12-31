# P3–P4 · Từ nhu cầu đến luồng gọi cứu hộ

Mục tiêu của MVP là để một người đi xe máy gọi được hỗ trợ trong tình huống thủng lốp, biết giá đã duyệt và tìm lại tiến độ. Các nhu cầu dưới đây là giả thuyết từ [hai chân dung](P2-HANH-TRINH.md). Mã UC dùng để đối chiếu [nghiệp vụ đang có](../../uml/use-case.md). Mã T chỉ [nhiệm vụ P6](P6-DANH-GIA.md).

## P3. User story và tiêu chí hoàn thành

| Story và nhu cầu | Yêu cầu có thể kiểm tra | Use case, màn hình và phép thử |
|---|---|---|
| US1 · Là người lái ở nơi lạ, tôi muốn xác nhận điểm hẹn khi GPS bị từ chối để thợ biết nơi đến. | R1 · Báo thiếu vị trí, cho đặt lại và xác nhận ghim. | UC03, S02-E/G/V/M, T1 |
| US2 · Là người đã nhập sự cố, tôi muốn sửa riêng điểm hẹn để khỏi nhập lại mô tả và số liên hệ. | R2 · Giữ dữ liệu khi trở về biểu mẫu và chỉ cho đi tiếp khi đủ thông tin. | UC03, S02 ↔ S03, kiểm tra chức năng K1 trên HTML. T1 chỉ đo xác nhận ghim. |
| US3 · Là người có lịch hẹn, tôi muốn so sánh giá và thời gian để chọn phương án phù hợp. | R3 · Hai thẻ dùng cùng đơn vị, nhãn ước tính và dấu chọn. | UC14, S03, T2 |
| US4 · Là người gọi cứu hộ, tôi muốn biết yêu cầu đã gửi để tránh gửi trùng. | R4 · Khóa nút lúc gửi, chuyển sang chờ báo giá kèm mã đơn. | UC03 → UC04, S03-L → S04-W, T2 |
| US5 · Là người trả tiền, tôi muốn kiểm tra phụ phí trước khi đồng ý để biết tổng phải trả. | R5 · Hiện giá cũ, phần chênh và tổng. Phải xác nhận để duyệt. Quay lại giữ nguyên đơn. | UC09 bước 3–4, S04-Q/D/A, T3 |
| US6 · Là người đang chờ, tôi muốn biết khi nào đội xuất phát để ước lượng lúc gặp thợ. | R6 · Phân biệt công ty đã nhận đơn với đội đã đi. Hiện mốc tính thời gian. | UC09 bước 5 và UC04, S04-A/T, T4 |
| US7 · Là người đã về trang chính, tôi muốn tìm lại đơn hiện tại để xem tiến độ mà không tạo đơn mới. | R7 · Lối vào ghi đúng mã và trạng thái, mở lại đúng tổng đã duyệt. | UC04, S01-T → S04-T, T4 |

### Story map theo thứ tự hoạt động

| Hoạt động | Xác định điểm hẹn | Chọn dịch vụ | Gửi đơn | Chốt tiền | Theo dõi |
|---|---|---|---|---|---|
| Bước | Kiểm tra vị trí → sửa nếu sai → mô tả sự cố | Xem gợi ý → so sánh hai đội | Chọn đội → gửi → kiểm tra mã | Đọc chi phí → xem lại → quyết định | Nhận biết xuất phát → tìm lại đơn |
| Chi tiết trong MVP | US1 đặt, xác nhận ghim. US2 giữ dữ liệu khi sửa | US3 đối chiếu giá và phút dự kiến | US4 khóa gửi và hiện mã #19 | US5 xem phụ phí, quay lại hoặc xác nhận tổng | US6 đọc mốc tính giờ. US7 mở lại đơn từ trang chính |
| Nên có khi mở rộng | Tra mốc theo tên | Mở rộng bán kính nếu trống | Thử gửi lại sau lỗi mạng | Từ chối giá kèm xác nhận | Hủy khi đơn còn chờ |
| Có thể bổ sung | Ảnh hiện trường thật | Xem chi tiết đánh giá | — | Giải thích từng phụ phí | Trao đổi theo đơn |

**Lý do ưu tiên.** Mất GPS có thể chặn toàn bộ yêu cầu. Giá trị so sánh chỉ xuất hiện khi người lái hiểu mình đang xem ước tính. Duyệt giá và theo dõi giải quyết hai quyết định khác nhau nên đều nằm trong đường chính. Thanh toán, đánh giá sau dịch vụ và quản trị nằm ngoài lần demo kết thúc ở trạng thái đang xử lý. Đây là phạm vi thử nghiệm UX. Ứng dụng đã triển khai một số chức năng mở rộng, gồm từ chối giá và hủy đơn.

**Giới hạn của v1.** Minh Long là phương án đối chiếu. Đơn mẫu chỉ đi tiếp với An Phát. Figma dùng dữ liệu cố định, HTML cho sửa trường mẫu. UC14 trả về danh sách hoặc thông báo chưa có kết quả. UC03 gồm chọn đội, gửi và nhận mã đơn. Trong UC09, công ty gửi báo giá, khách duyệt rồi công ty báo xuất phát. Nút “Quay lại” ở S04-D chỉ đóng hộp thoại. UC04 cho khách xem tiến độ.

## P4. Phân tích nhiệm vụ

**Điểm bắt đầu.** Khách đã đăng nhập, xe máy thủng lốp và có thể chỉ ra một mốc gần nơi đứng. Khách cần kiểm tra địa điểm và mô tả triệu chứng. Hai thông tin người lái chưa thể tự biết là tổng tiền công ty đề nghị và lúc đội thực sự xuất phát. Do đó, sau khi gửi cần có phản hồi của công ty ở cả hai mốc.

### Phân tích nhiệm vụ phân cấp (HTA)

Mục tiêu 0 là gọi được đội cứu hộ và biết khi nào đội đã lên đường. Đây là phân tích luồng đề xuất theo *HCI 08 Task Analysis*, slide 23–26.

| Mục tiêu con | Thao tác và quyết định | Điều kiện chuyển bước |
|---|---|---|
| 1. Hẹn đúng chỗ | 1.1 Nhận diện mốc gần xe. 1.2 Đối chiếu vị trí. 1.3 Đặt và kiểm tra lại ghim nếu thiếu hoặc sai. 1.4 Kiểm tra mô tả và liên hệ. | Bỏ qua 1.3 nếu điểm đã đúng. Lặp 1.3 nếu chưa khớp mốc. |
| 2. Gọi một đội | 2.1 Xem dịch vụ. 2.2 Cân nhắc giá và thời gian. 2.3 Chọn và gửi. 2.4 Nhận mã. | Quay về 1 nếu thông tin sai. Khi đang gửi, đợi mã đơn để tránh gửi trùng. |
| 3. Quyết định về giá | 3.1 So ước tính với tổng mới. 3.2 Kiểm tra khoản tăng. 3.3 Xác nhận nếu chấp thuận. | Chỉ bắt đầu khi có báo giá. Có thể lặp 3.1–3.2. Nếu chưa đồng ý, dừng ở báo giá. |
| 4. Theo dõi đội | 4.1 Đọc trạng thái. 4.2 Xác định lúc tính 20 phút. 4.3 Mở lại đơn nếu đã về trang chính. | Đợi đội báo đi trước khi tính thời gian đến. Kết thúc khi xác định được trạng thái đúng đơn. |

**Kế hoạch 0.** Thực hiện 1 → 2 → 3 → 4 theo điều kiện trên. Nếu đã có đơn đang đi, vào thẳng 4 từ thẻ đơn. Đơn #19 mô phỏng nhánh khách đồng ý. Từ chối báo giá là luồng khác, ngoài demo.

**Task flow cho mục tiêu gửi một yêu cầu.** Mở trang chính → gọi cứu hộ → xác nhận vị trí và sự cố → tìm dịch vụ → chọn đơn vị → gửi một lần → thấy mã đơn chờ báo giá. Tiêu chí hoàn tất tác vụ này là có mã đơn.

**User flow cho toàn bộ tình huống.** Đường liền biểu diễn hành động hoặc quyết định của khách. Đường đứt biểu diễn phản hồi tự động. Sơ đồ tập trung vào điểm hẹn, chọn đội và duyệt giá.

```mermaid
flowchart TD
  home["S01 · Trang chính"] -->|Gọi cứu hộ ngay| form["S02 · Thông tin sự cố"]
  form --> gps{"Có điểm hẹn phù hợp?"}
  gps -->|Đúng · Tìm cứu hộ| pick["S03 · So sánh đơn vị"]
  gps -->|Sai · Sửa vị trí| pin
  gps -->|Thiếu GPS| err["S02-E · Báo thiếu vị trí"]
  err -->|Đặt ghim| pin["S02-G · Chọn điểm"]
  pin -->|Chạm bản đồ| verify["S02-V · Kiểm tra mốc"]
  verify -->|Đặt lại| pin
  verify -->|Xác nhận| fixed["S02-M · Đã ghim"]
  fixed -->|Tìm cứu hộ| pick
  pick -->|Sửa thông tin trên Figma| fixed
  pick -->|Đổi| changed["S03-C · Vá lốp sau xe máy"]
  changed -->|Đổi| pick
  changed -->|Sửa thông tin| fixed
  changed -->|Xem Minh Long| alt
  changed -->|Gửi · trở về nhãn mặc định| lock
  fixed -->|Sửa vị trí| pin
  pick -->|Xem Minh Long| alt["S03-B · Chỉ so sánh"]
  alt -->|Chọn An Phát| chosen["S03 · An Phát được chọn"]
  pick -->|Chọn hoặc giữ An Phát| chosen
  chosen -->|Gửi yêu cầu| lock["S03-L · Đang gửi"]
  lock -.->|1,2 giây| waitQ["S04-W · Chờ báo giá"]
  waitQ -.->|5 giây| quote["S04-Q · Chờ khách duyệt"]
  quote -->|Duyệt giá| dialog["S04-D · Xác nhận"]
  dialog -->|Quay lại| quote
  dialog -->|Đồng ý| accepted["S04-A · Chờ xuất phát"]
  accepted -.->|6 giây| travel["S04-T · Đội đã đi"]
  travel --> done(["Kết thúc · Biết đội đã xuất phát"])
  travel -->|Về trang chính| active["S01-T · Có đơn"]
  active -->|Xem đơn 19| travel
```

### Kiến trúc thông tin và điều hướng

**Sitemap.** Mỗi nhánh là một nhóm thông tin. Thứ tự thao tác nằm ở user flow phía trên.

```text
Trang chính (S01, S01-T)
├── Tạo yêu cầu
│   ├── Thông tin sự cố (S02) → vị trí, xe, mô tả, liên hệ, ảnh
│   │   └── Đặt ghim → chọn điểm, kiểm tra mốc
│   └── Chọn đơn vị (S03) → dịch vụ, danh sách so sánh, gửi
└── Đơn hiện tại (S04)
    ├── Mã đơn, đơn vị, điểm hẹn
    ├── Báo giá và xác nhận
    └── Tiến độ và dự kiến đến
```

| Vị trí trong sitemap | Nội dung được nhóm | Cách đi đến và quay lại |
|---|---|---|
| Trang chính S01 / S01-T | Điểm hiện tại, tạo yêu cầu, đơn đang xử lý nếu có | Nút chính mở biểu mẫu. Thẻ đơn hiện tại mở chi tiết. |
| Trang chính → Tạo yêu cầu → Bước 1 | Điểm hẹn, phương tiện, mô tả, liên hệ và ảnh | “Sửa vị trí” mở bước chọn ghim. “Tìm cứu hộ” tiếp tục. |
| Trang chính → Tạo yêu cầu → Bước 2 | Dịch vụ, các thẻ đơn vị và giá ước tính | “Sửa thông tin” về bước 1. “Gửi yêu cầu” tạo đơn. |
| Trang chính → Đơn hiện tại | Mã đơn, công ty, báo giá, trạng thái và thời gian | Hộp thoại giữ người dùng trong ngữ cảnh đơn. Từ trạng thái đang đi có thể về trang chính. |

Hai bước tạo yêu cầu có thứ tự phụ thuộc, nên dùng nút đi tiếp và liên kết sửa thay cho việc cho phép nhảy bước bằng tab. Các trạng thái chờ cùng thuộc một trang chi tiết. Chính người cần hành động tiếp quyết định nội dung ưu tiên của trang. Đối chiếu [phần trình bày P4–P5](../B/THIET-KE.md) với [UC09](../../uml/uc09.md).

### Danh mục màn hình và chú thích luồng

Đối chiếu 17 mã frame trong [plugin của B](../B/figma/code.js) với [14 ảnh](../B/anh/). Các biến thể cùng mục đích được nhóm lại. Ba frame S02-P, S03-C và S03-B chưa có ảnh riêng trong bộ 14 ảnh.

| Mã Figma | Loại và phản hồi | Thao tác, điều kiện hoặc giới hạn |
|---|---|---|
| S01, S01-T | Hai trạng thái trang chính | Bắt đầu yêu cầu hoặc mở lại #19 khi đội đã đi. |
| S02, S02-E, S02-M | Biểu mẫu với GPS, lỗi vị trí hoặc ghim thủ công | Mất GPS dẫn tới E. Có vị trí và đủ dữ liệu mới tìm đội. |
| S02-G, S02-V | Chọn điểm và kiểm tra | Đặt lại về G. Xác nhận về M. |
| S02-P | Ảnh minh họa | Tùy chọn, chưa kiểm chứng tải tệp thật. |
| S03, S03-C, S03-B | Chọn đơn vị và các biến thể | “Đổi” chuyển qua lại giữa “Vá lốp xe máy” và “Vá lốp sau xe máy”. S03-B cho xem Minh Long. Chỉ An Phát đi tiếp được. Gửi từ S03-C làm mất nhãn vừa chọn ở S03-L và S04-W. |
| S03-L | Đang gửi | Khóa thao tác gửi, đợi mã. |
| S04-W, S04-Q | Cùng đơn đang chờ | W đợi công ty. Q đợi quyết định của khách. |
| S04-D | Hộp thoại trên báo giá | Quay lại Q giữ đơn. Đồng ý mới sang A. |
| S04-A, S04-T | Đã tiếp nhận, sau đó đang xử lý | A chưa tính thời gian đi đường. T cho về trang chính và mở lại đơn. |

**Mô hình và quy tắc điều hướng.** Trang chính là điểm vào chung. Hai bước tạo đơn dùng nút tuần tự, không có menu hay tab riêng trong luồng này. “Tìm cứu hộ” tra theo thông tin sự cố và địa điểm. Danh sách mẫu có hai đội nên chưa cần ô tìm tên.

**Giữ dữ liệu khi sửa.** Trên [Figma](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=3-369), cả S03 và S03-C luôn đưa “Sửa thông tin” về S02-M, phù hợp khi người lái đã ghim thủ công. Trên [HTML](../B/demo.html), vị trí tự động quay về S02, ghim thủ công về S02-M. Đây là hành vi mong muốn cho R2. Lỗi thiếu vị trí dẫn về bước chọn ghim. Thiếu mốc, mô tả dưới 10 ký tự hoặc thiếu liên hệ thì bản HTML báo lỗi tại biểu mẫu.

**Thời gian.** Các khoảng tự chuyển lấy từ [bản v1 của B](../B/TIEN-DO.md). Đây là thời gian mô phỏng phản hồi. Ghi thời gian người dùng thao tác riêng khi thử [T1–T4](P6-DANH-GIA.md). Khoảng 20 phút là dự kiến di chuyển của đội cứu hộ.

Căn cứ phương pháp gồm *Thực hành UX.docx*, Bài 3 mục 2–3 và Bài 4 mục 1–4, *P3 Feature set – MVP*, slide 57, 74–75, 77, *P4 Flow IA design*, slide 18, 43, *P4 User Flow IA*, slide 20, 38–49 và *HCI 08 Task Analysis*, slide 24, 98.

### Bộ luồng để phóng to khi bảo vệ

Mở [lưới trên Figma](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-2) hoặc [trình xem ngoại tuyến](luong/index.html). Xem [ảnh tổng hợp](luong/anh/00-Tong-quan.png) và [bảng tra mười sơ đồ](luong/README.md). U01–U05 thể hiện luồng chính, nhánh thay thế, lỗi, vòng quay lại và điều hướng. T01–T05 mỗi hình đi theo một đường tới mục tiêu. U04 và T05 minh họa cách sửa dữ liệu trên HTML. U05 làm rõ khác biệt giữa quay lại xem giá và xác nhận trả 190.000 đ. Nhánh đổi dịch vụ và các giới hạn Figma được mô tả trong Mermaid và danh mục màn hình ở trên.

### Nguồn hình cho báo cáo và trình chiếu

Thống nhất dùng nguyên PNG màu từ [thư mục sơ đồ](so-do/) khi chèn vào [Word](../BAO-CAO-RESQROAD.docx) và [PowerPoint](ResQRoad-P1-P6.pptx). Chỉ áp dụng kiểu đen trắng cho phần trình bày văn bản và bảng. Nếu thay đổi luồng, cập nhật hình nguồn trước rồi thay cùng một ảnh ở cả hai tệp.

| Ảnh đã xuất | Vị trí trong Word | Slide | Câu hỏi hình trả lời |
|---|---|---|---|
| [HTA](so-do/01-hta.png) | Hình 2.1 | 16 | Người lái phải làm những việc nào, khi nào được bỏ qua hoặc lặp lại? |
| [Task flow](so-do/02-task-flow.png) | Hình 2.2 | 7 | Khi GPS đúng, người lái làm gì để gửi yêu cầu và biết đã gửi thành công? |
| [User flow](so-do/03-user-flow.png) | Hình 2.3 | 8 | Khi mất GPS hoặc muốn xem lại giá, người lái đi theo nhánh nào để tiếp tục? |
| [Sitemap](so-do/04-sitemap.png) | Hình 2.4 | 9 | Vì sao trang chính tách lối tạo yêu cầu và lối xem đơn đang xử lý? |

**Cách tạo hình.** Đầu vào gồm mục tiêu người lái, ca sử dụng UC03, UC04, UC09, UC14, mã màn hình và các điều kiện chuyển bước của đơn #19. Codex hỗ trợ dựng hình bằng Python và ReportLab. Bốn bản vẽ vector được kết xuất ở tỷ lệ 2× thành PNG rộng 2.400 px. Sơ đồ Mermaid phía trên diễn tả thêm nhánh đổi dịch vụ và xem Minh Long, không phải tệp trực tiếp sinh ra PNG.

**Vai trò của Figma.** Đề Thực hành UX, phần 4 mục 1–4 yêu cầu phân tích nhiệm vụ, luồng tác vụ, luồng người dùng và kiến trúc thông tin. Phần 5 mục 2–3 yêu cầu wireframe thể hiện luồng và phát triển bản mẫu. Phụ lục công cụ của phần 4 gợi ý FlowMapp AI và plugin Figma. Nhóm dùng Figma để trình diễn tương tác. Chưa thấy quy định phải dựng lại bốn hình trên trong Figma.

**Khi demo.** Theo *P4 User Flow IA*, slide 20 và *P4 Flow IA design*, slide 26, cần chỉ ra luồng chính, luồng thay thế, lỗi, danh mục màn hình và cách điều hướng. Dùng ba tình huống dưới đây để kiểm tra bản mẫu trước khi báo cáo.

1. GPS đúng, chọn An Phát rồi gửi. Chỉ vào mã #19 ở S04-W và giải thích vì sao đây là mốc kết thúc tác vụ gửi.
2. Mất GPS ở S02-E, đặt ghim tại S02-G, xem lại ở S02-V và thử đặt lại trước khi xác nhận về S02-M. Dùng HTML nếu cần minh họa việc giữ dữ liệu nhập hoặc chặn mô tả quá ngắn.
3. Từ S04-Q mở S04-D, quay lại để đối chiếu tổng tiền rồi mới duyệt. Phân biệt S04-A với S04-T, sau đó về S01-T và mở lại đúng đơn. Nút quay lại chỉ đóng hộp thoại. Bản mẫu chưa có nhánh từ chối báo giá.
