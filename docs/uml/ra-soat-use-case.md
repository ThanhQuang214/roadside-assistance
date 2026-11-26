# Rà soát mục tiêu và phạm vi Use Case

**Mốc ban đầu** gồm 13 UC trong [biên ứng dụng web](tac-nhan.md). Xem [danh mục hiện hành](use-case.md) và kết quả duyệt ở mục 6. Đối chiếu mã tại `b271abe`, phần ứng dụng và hợp đồng không đổi từ `d49139a`. Tên gốc UC01–UC12 lấy từ Bảng 3 bản tiến độ tuần 4 lưu cục bộ. UC13 là phần bổ sung đã thống nhất.

**Phương án ban đầu cho hình tổng quan** là giữ cả 13 mục tiêu, làm rõ phạm vi UC03 và UC09, đưa thêm **Tìm dịch vụ cứu hộ phù hợp** và **Ghi nhận thanh toán cứu hộ**. Phương án này có 15 UC. Ghi nhận cẩm nang ở nhóm hỗ trợ. Xem mục 6 về các quyết định mới hơn.

**Cập nhật sau rà soát.** Các ví dụ và phép thử trong mục 1–5 mô tả phiên bản cũ. Mục 6 ghi quyết định hiện hành. Theo [quy tắc mới](uc09-thanh-toan.md#4-giá-chốt-và-xác-nhận-thanh-toán), tên đã chốt là **UC15 – Xác nhận thanh toán cứu hộ**. Mục tiêu này xác định khoản tiền đã được công ty xác nhận hay còn chờ. A3 xác nhận trước thì kết thúc ngay.

## 1. Cách kiểm tra

Dùng [bài 02 bản mới, ký hiệu UC+](quy-tac.md) làm căn cứ chính. Các câu hỏi dưới đây áp dụng quy tắc UC-02 của dự án. Số lượng UC là lựa chọn mô hình hóa sau khi xét bằng chứng.

| Câu hỏi | Căn cứ trong UC+ | Phép thử trên dự án |
|---|---|---|
| Nếu dừng ở đây, ai đã đạt được điều gì? | Tr. 5–8, slide 20–31 về giá trị, tên và phân rã chức năng | Biết tình trạng đơn có giá trị. Nhập lý do hủy xong vẫn chưa hủy được đơn. |
| Khi nào actor bắt đầu, có thể quay lại lúc nào, kết thúc ở đâu? | Tr. 10, slide 40–43 và tr. 22, slide 88–90 về luồng và điều kiện | A3 mở lại đơn đã hoàn tất để ghi tiền. A3 không cần thực hiện lại việc cứu hộ. |
| Kết quả có thể chỉ là thông tin không? | Tr. 18, slide 74 về tìm kiếm | A2 biết có gói nào trong phạm vi và giá bao nhiêu, ngay cả khi chưa đặt. |
| Có đang tách từng thao tác hoặc gom quá nhiều mục tiêu? | Tr. 7–8, slide 27–31 và tr. 15, slide 60–62 | Tách theo quyết định của actor. Đổi bộ lọc, chuyển màn hình và tính khoảng cách là bước thực hiện. |
| Mục tiêu có trùng nhau, bỏ sót yêu cầu hoặc mô tả quá khả năng hệ thống? | Tr. 25–26, slide 102–105 | Đối chiếu từng kết quả với [đề bài](../topic.pdf) §3–4, giao diện, API và trạng thái dữ liệu. |

Xem thêm [IBM về mục tiêu của Use Case](https://www.ibm.com/docs/en/dma?topic=diagrams-use-cases) và [hướng dẫn viết Use Case, phần CRUD](https://public.dhe.ibm.com/software/rational/web/whitepapers/RAW14023-USEN-00.pdf). Phần so sánh hai bản bài giảng và lưu ý về slide 30–31 ở [danh mục nguồn](quy-tac.md).

**Có kết quả riêng là điều kiện cần.** Khi cân nhắc đưa lên tổng quan, xét thêm liệu actor có lý do riêng để khởi đầu lượt tương tác và việc tách có làm rõ trách nhiệm hay tránh bỏ sót yêu cầu. Một UC có thể cần dữ liệu đã tồn tại, chẳng hạn một đơn đã hoàn tất. Nhiều UC có thể dùng chung màn hình. Số API, số màn hình và số lần đổi trạng thái đều không quyết định số UC.

## 2. Rà từng mục tiêu

| Mã và tên hiện tại | Khi nào bắt đầu và kết quả mong đợi | Đề xuất và bằng chứng |
|---|---|---|
| UC01 Đăng ký tài khoản | A1 muốn tham gia hệ thống. Tài khoản được tạo, với công ty có thêm hồ sơ chờ duyệt. | Giữ hai biến thể cá nhân và công ty trong cùng UC. [Đăng ký](../../src/auth/auth.api.ts) chưa cấp quyền nhận đơn cho công ty. |
| UC02 Đăng nhập | A0 cần truy cập hệ thống. Có phiên hợp lệ theo vai trò. | Giữ ở nhóm hỗ trợ truy cập. [Đăng nhập](../../src/auth/session.tsx) có thể diễn ra độc lập. Kiểm tra phiên cho từng yêu cầu là xử lý nội bộ. |
| UC03 Yêu cầu cứu hộ khẩn cấp | A2 quyết định nhờ một đơn vị cứu hộ. Nhận mã đơn ở trạng thái Pending. | Đổi thành **Gửi yêu cầu cứu hộ**. [Mức khẩn cấp](../../src/matching-ai/incident-types.ts) có cả LOW. Phân biệt việc so sánh dịch vụ với [tạo đơn](../../src/rescue-request/rescue-request.api.ts). |
| UC04 Theo dõi yêu cầu cứu hộ | A2 muốn biết tình hình một đơn đã gửi. Biết trạng thái, thời gian đến dự kiến (ETA) hoặc lý do kết thúc nếu có. | Giữ. [Danh sách và lịch sử](../../src/rescue-request/RescueHomePage.tsx) dẫn tới [chi tiết](../../src/rescue-request/TrackRequestPage.tsx). Cập nhật định kỳ là cách cung cấp thông tin. |
| UC05 Hủy yêu cầu cứu hộ | A2 không còn cần cứu hộ. Đơn của mình chuyển từ Pending sang Cancelled. | Giữ riêng với UC04. [Hủy thành công](../../src/shared/state/rescue-request-state.ts) chấm dứt khả năng nhận đơn. Từ chối của A3 có chủ thể và ý nghĩa khác. |
| UC06 Đánh giá chất lượng dịch vụ | A2 muốn phản hồi về đơn của mình đã Completed. Đánh giá được ghi và điểm công ty được cập nhật. | Giữ. [Mỗi đơn một lượt](../../src/feedback-chat/review.api.ts). Đánh giá không chứng minh khách đã thực hiện một thao tác xác nhận hoàn tất riêng. |
| UC07 Trao đổi tin nhắn theo đơn | A2 hoặc A3 cần làm rõ sự cố hoặc thỏa thuận với bên còn lại. Tin được lưu và bên kia có thể đọc. | Giữ một UC cho hai bên. [Đơn kết thúc chỉ xem lịch sử](../../src/feedback-chat/chat.api.ts). Không tách gửi, nhận, đánh dấu đã đọc. |
| UC08 Quản lý thông tin và dịch vụ cứu hộ | A3 cần cập nhật khả năng cung cấp dịch vụ. Gói và giá, phương tiện hoặc hồ sơ và phạm vi được cập nhật. | Giữ một UC tổng quan, ba luồng 3a–3c. Có thể đổi tên thành **Quản lý hồ sơ và năng lực cứu hộ** để bao quát [phương tiện](../../src/company-management/company.api.ts). |
| UC09 Tiếp nhận và điều phối cứu hộ | A3 cần phản hồi đơn chờ hoặc tiếp tục xử lý đơn đã nhận. Có quyết định nhận kèm ETA hoặc từ chối kèm lý do. Đơn được xử lý thành công kết thúc ở Completed. | Đề xuất **Tiếp nhận và xử lý yêu cầu cứu hộ**. Tách mục tiêu ghi tiền. [Giao diện](../../src/rescue-request/DispatchPage.tsx) chưa thể hiện phân xe và nhân viên cụ thể. |
| UC10 Thẩm định đơn vị cứu hộ | A4 cần quyết định một hồ sơ công ty đang chờ. Hồ sơ được duyệt hoặc bị từ chối có lý do. | Giữ. Hai kết quả của [một quyết định thẩm định](../../src/company-management/admin.api.ts). Trạng thái duyệt khác trạng thái khóa tài khoản. |
| UC11 Kiểm duyệt nội dung đánh giá | A4 xem xét đánh giá. Nội dung bị ẩn, được hiện lại hoặc bị xóa. | Giữ một UC. [Kiểm duyệt](../../src/company-management/admin.api.ts) ảnh hưởng đến điểm hiển thị. Xóa và ẩn có khả năng khôi phục khác nhau. |
| UC12 Thống kê vận hành | A4 cần biết tình hình vận hành. Nhận số liệu về đơn, tần suất, công ty và đánh giá. | Đề xuất **Xem thống kê vận hành** để rõ mục tiêu của A4. [Các chỉ số](../../src/company-management/admin.api.ts) cần kiểm tra riêng theo §3.4. |
| UC13 Quản lý tài khoản người dùng | A4 cần tra cứu hoặc kiểm soát quyền truy cập của cá nhân, công ty. Xác định tài khoản và tình trạng khóa, có thể khóa hoặc mở khóa. | Giữ. Giới hạn [thao tác hiện có](../../src/company-management/UserManagementPage.tsx) ở tra cứu và kiểm soát truy cập. Không hứa xử lý mọi vấn đề tài khoản trong §3.4. |

## 3. Ba ranh giới dễ chia sai

### UC03 và tìm dịch vụ

[Đề bài](../topic.pdf) §3.2 nêu cả tìm kiếm và gửi yêu cầu. §4.1 bước 4–5 đặt chúng liền nhau trong một quy trình. Trên [giao diện tạo yêu cầu](../../src/rescue-request/CreateRequestPage.tsx), A2 điền thông tin sự cố trước khi tới danh sách. Chưa có trang tìm riêng từ trang chủ.

| Mục tiêu của A2 | Dữ liệu và hành động cần thiết | Điểm dừng |
|---|---|---|
| Tìm dịch vụ cứu hộ phù hợp | Có vị trí và loại dịch vụ. A2 xem các gói, khoảng cách, giá, ETA và đánh giá, có thể đổi bán kính và cách sắp xếp. | Biết các lựa chọn hoặc biết không có kết quả trong phạm vi. Chưa phát sinh đơn. |
| Gửi yêu cầu cứu hộ | A2 chọn đơn vị và gói, xác nhận gửi thông tin sự cố. Hệ thống kiểm tra lại khả năng cung cấp. | Thành công khi có mã đơn Pending. Nếu gói đã ngừng cung cấp, cần chọn lại. |

**Lý do đề xuất tách** là nhu cầu so sánh trước khi cam kết, được §3.2 nêu đích danh và có thể kiểm chứng bằng kết quả hiển thị. Nhận xét trước đây rằng danh sách chưa hoàn thành UC03 vẫn đúng, nhưng chỉ giải đáp mục tiêu gửi đơn. Nếu nhóm chỉ hỗ trợ chọn nhanh để gửi và không coi so sánh là mục đích sử dụng, giữ tìm kiếm thành luồng con có tên trong UC03 và vẫn truy vết §3.2.

Khi viết đặc tả, chỉ mô tả phần tìm kiếm chi tiết ở một nơi. Phân loại văn bản là yêu cầu bắt buộc của đề. Khi AI lỗi hoặc chưa gợi ý được dịch vụ, người dùng có thể chọn loại dịch vụ. Xác định vị trí, phân loại, xếp hạng và xem nhận xét của một đơn vị phục vụ lựa chọn. Chưa có căn cứ tách mỗi thao tác thành UC. [Bộ tìm kiếm](../../src/matching-ai/matching.api.ts) xét gói và bán kính, không chứng minh có xe đang rảnh.

### UC08 và ba luồng duy trì dịch vụ

[Đề bài](../topic.pdf) §3.1 nêu ba nhóm dữ liệu. Mỗi nhóm có giá trị, nhưng cùng phục vụ mô tả năng lực mà công ty cung cấp. Ở tổng quan, giữ [ba luồng thay thế](use-case.md#3-ca-thử-nhóm-crud-cho-uc08) dưới một tên. Ở đặc tả, mỗi luồng có đầu vào, quy tắc và kết quả riêng. A3 cập nhật giá thành công là có thể dừng, không cần đi qua hai luồng kia. A3 chưa duyệt vẫn xem được hồ sơ của mình.

Nếu sau này có nghiệp vụ phân xe cho từng đơn, cần xét lại mục tiêu đó theo đơn cụ thể. Khai báo một xe vào danh sách phương tiện của công ty chưa tạo ra quyết định phân xe.

### UC09 và ghi nhận thanh toán

[Đề bài](../topic.pdf) §4.2 mô tả cả quá trình của công ty. Cần phân biệt ba lượt dưới đây khi duyệt [kịch bản UC09](uc09.md).

| Lượt của A3 | Bắt đầu | Kết quả và giới hạn |
|---|---|---|
| Phản hồi yêu cầu | Đơn Pending thuộc công ty | Accepted kèm ETA hoặc Rejected kèm lý do. Nhánh từ chối kết thúc tại đây. |
| Xử lý đơn đã nhận | Đơn Accepted hoặc tiếp tục từ InProgress | Cập nhật tiến độ, ETA khi cần và hoàn tất. Có thể đạt Completed khi chưa có bản ghi thanh toán. |
| Ghi nhận thanh toán cứu hộ | Ghi cùng lúc hoàn tất hoặc mở lại đơn Completed | Lưu hoặc sửa số tiền, phương thức và ghi chú. Khi ghi sau, trạng thái đơn vẫn Completed. |

**Khuyến nghị** giữ hai lượt đầu trong UC09 tổng quan, mô tả riêng đường từ chối và đường tiếp tục đơn đã nhận. Cùng một công ty chịu trách nhiệm thực hiện yêu cầu. Việc nhận có kết quả riêng, nên có thể tách thành mục tiêu phản hồi trong mô hình chi tiết nếu cần đánh giá trách nhiệm tiếp nhận riêng. Không cần một UC cho từng lần thay đổi ETA hay bấm bắt đầu.

**Tách lượt thứ ba** vì A3 có thể quay lại chỉ để điều chỉnh khoản đã ghi sau khi cứu hộ kết thúc. Kết quả cần kiểm tra là bản ghi tài chính của đơn. Không có giao dịch chuyển tiền trực tuyến. [API](../../src/rescue-request/rescue-dispatch.api.ts) vẫn hỗ trợ hoàn tất và ghi tiền trong cùng giao dịch dữ liệu. Khi gửi kèm khoản không hợp lệ, không được báo hoàn tất thành công.

## 4. Mục tiêu hỗ trợ và yêu cầu chưa được chứng minh

| Phạm vi | Bằng chứng và cách xử lý |
|---|---|
| Tra cứu hướng dẫn tự xử lý sự cố | [Cẩm nang](../../src/feedback-chat/GuidePage.tsx) có [đường dẫn công khai](../../src/main.tsx). Khách hoặc người gặp sự cố đọc hướng dẫn và có thể dừng mà không đăng nhập hay tạo đơn. Ghi nhận là UC hỗ trợ riêng. Nếu hình tổng quan cần bao quát cả hỗ trợ tự xử lý, đưa thêm mục tiêu này, thành 16 UC theo phương án đề xuất. |
| Xem tài khoản của mình, đăng xuất | [Trang tài khoản](../../src/auth/AccountPage.tsx) phục vụ người có phiên. Ghi ở phần hỗ trợ truy cập khi cần mô tả chi tiết. Không gộp với quản trị tài khoản của A4. |
| Tư vấn cộng đồng, §3.3 | Cẩm nang tĩnh và nhắn tin hai bên theo đơn chưa đáp ứng trao đổi với người đi đường khác. Cần quyết định phạm vi trước khi thêm vai trò và mục tiêu. |
| Khách xác nhận dịch vụ, §4.1 bước 8 | Tại `f12d6b4`, UC04 có nút xác nhận dịch vụ. Nhóm đã quyết định bỏ bước này, xem mục 6. |
| Chọn xe và điều phối nhân viên, §4.2 bước 2–4 | [Dữ liệu đơn](../contracts/schema.sql) ghi loại xe gặp sự cố. Chưa thấy gán xe cứu hộ hoặc nhân viên cụ thể cho đơn. Cần xác định công ty tự sắp xếp bên ngoài hay ứng dụng phải lưu phân công. |
| Quản trị, §3.4 | UC13 chưa bao phủ hết hỗ trợ đăng nhập và xác minh danh tính cá nhân. UC12 có tỷ lệ hoàn thành trên số đơn kết thúc. Chưa có định nghĩa tỷ lệ phản hồi. Cần thống nhất chỉ số trong UC12, tránh tách từng chỉ số thành một UC. |

## 5. Bằng chứng thực thi

Thử các router Express trên máy cục bộ, SQLite trong bộ nhớ, bản đồ ngoại tuyến và phân loại nhập tay. Dữ liệu gồm một A2, một A3 đã duyệt có gói vá lốp trong phạm vi, chưa khai báo xe cứu hộ và một A4. Đây là kết quả thử API tại mốc đối chiếu. Chưa chạy thử toàn bộ thao tác qua trình duyệt trong lượt rà này.

| Tình huống | Kết quả quan sát được | Ý nghĩa |
|---|---|---|
| A2 tìm gói, sau đó gửi yêu cầu mức LOW | Tìm được một lựa chọn, bảng đơn có 0 dòng. Gửi thành công trả 201 và Pending. | Hai kết quả phân biệt được. Tên UC03 nên bao quát các mức khẩn cấp. |
| A3 nhận kèm ETA 20 phút, A2 thử hủy | Đơn Accepted, hủy trả 409. | UC05 cần kiểm tra lại trạng thái tại thời điểm hủy. |
| A3 bắt đầu, hoàn tất với `{}`, A2 đánh giá 4 sao, A3 ghi 120.000 đồng | Completed chưa có thanh toán. Đánh giá trả 201. Ghi tiền trả 200, đơn vẫn Completed và đã được đánh giá. | Hoàn tất, đánh giá và ghi tiền có kết quả riêng. Không được bắt buộc ghi tiền trước đánh giá. |
| Với đơn khác, A4 lần lượt thử khóa rồi mở khóa A3 khi Pending, Accepted và InProgress | Cả ba lần khóa đều trả 200, trạng thái đơn giữ nguyên. Tìm kiếm trả 0 lựa chọn khi khóa, trở lại 1 khi mở khóa. | **Lệch quy tắc UC13 đã chốt** về cảnh báo và từ chối khóa khi còn đơn đang mở. Đã sửa tại `f12d6b4`, xem [điều kiện khóa](use-case.md#2-đối-chiếu-các-mục-tiêu-hiện-có). |

Chạy riêng [6 kiểm thử công ty và thẩm định](../../src/company-management/company.test.ts) và [5 kiểm thử thống kê, đánh giá, kiểm duyệt và chat](../../src/feedback-chat/feedback.test.ts). Cả 11 đạt. Các phép thử liên luồng ở bảng trên dùng dữ liệu tạm, không nằm trong 11 kiểm thử đó.

## 6. Kết quả duyệt

1. Đã thống nhất **UC03 – Gửi yêu cầu cứu hộ** và tách **Tìm dịch vụ cứu hộ phù hợp** của A2. Dùng mã tiếp theo UC14 để giữ mã cũ.
2. Đã thống nhất **UC08 – Quản lý hồ sơ và năng lực cứu hộ** với ba luồng và **UC09 – Tiếp nhận và xử lý yêu cầu cứu hộ**. Đã chốt [quy tắc chốt giá và hoàn tất đơn](uc09-thanh-toan.md#4-giá-chốt-và-xác-nhận-thanh-toán). UC09 đưa đơn sang chờ thanh toán. UC15 hoàn tất đơn khi công ty xác nhận đã nhận đủ. Bỏ bước xác nhận dịch vụ riêng. UC06 tùy chọn sau khi đơn hoàn tất. Không tách UC16.
3. Danh mục tổng quan dừng ở UC15. Cẩm nang thuộc nhóm hỗ trợ ngoài hình tổng quan.

Các yêu cầu còn thiếu ở mục 4 cần quyết định nghiệp vụ riêng. Đã chốt duy nhất [UC05 `«extend»` UC04](use-case.md#6-điểm-mở-rộng-của-uc04) trên hình tổng quan.
