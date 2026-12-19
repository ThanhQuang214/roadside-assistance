# Biên hệ thống và tác nhân

Mốc mã nguồn `d49139a`. Giữ mã UC01–UC12 của Hình 1 tuần 4 và bổ sung UC13 cho A4, UC14 cho A2 và UC15 cho A2, A3 sau [rà soát mục tiêu](ra-soat-use-case.md). Mã quy tắc có dấu gạch ngang để phân biệt với mã ca sử dụng.

**Đã chốt cho dự án, quy tắc UC-01.** Đối tượng của Use Case tổng quan là ứng dụng web hỗ trợ sự cố xe trên đường, gồm React và Node.js cùng dữ liệu SQLite do ứng dụng quản lý. Giữ S1 và S2 là hai actor hỗ trợ bên ngoài biên này. Quyết định này áp dụng cho mô hình hóa, không thay đổi kiến trúc. Cấu trúc A0–A4 đã chốt tại mục 4. [R01](exports/R01-tong-quan.png) nối S2 với UC03 và UC14. Xem [hai kịch bản tính tuyến](use-case.md#7-tìm-dịch-vụ-và-gửi-yêu-cầu).

## 1. Cách xác định actor

Bài 02 bản ưu tiên (UC+ trong [danh mục nguồn](quy-tac.md)) tr. 3, slide 10–12 dùng ví dụ tổng đài và hệ thống gọi tự động để đặt câu hỏi về biên. Tr. 4, slide 13–15 tách người cụ thể khỏi vai trò. Tr. 25, slide 102 yêu cầu kiểm tra có nên gộp hay tách vai trò và từng vai trò tham gia UC nào. Bản 02 còn lại tr. 6, slide 23 minh họa generalization giữa actor. Xem thêm [IBM về actor](https://www.ibm.com/docs/en/rsas/7.5.0?topic=diagrams-actors) và [phạm vi của sơ đồ](https://www.ibm.com/docs/en/systems-engineering/1.7.0?topic=views-use-case-view).

1. Ghi tên đối tượng đang mô hình hóa, thành phần thuộc phạm vi và mức chi tiết. Nếu thiếu biên, yêu cầu làm rõ trước khi kết luận sai về actor ngoài.
2. Với từng ứng viên, ghi vai trò, UC, dữ liệu gửi hoặc nhận qua biên và nguồn. Actor có thể chỉ nhận dữ liệu. Không buộc mọi actor phải khởi tạo UC.
3. Phân biệt vai trò với tài khoản, trạng thái duyệt và thành phần triển khai. Cùng một người có thể đóng nhiều vai. Một API, thư viện hay tiến trình chạy riêng chưa đủ để xác định actor.
4. Với actor cha, thử thay bằng từng actor con ở mọi UC liên kết với cha. Nếu quyền hoặc mục tiêu không đúng cho một nhánh, thu hẹp trách nhiệm chung. Mũi tam giác rỗng hướng về cha.
5. Kiểm tra cùng phạm vi giữa hình tổng quan, đặc tả, BCE và sequence. Khi đổi biên ở sơ đồ chi tiết, ghi rõ lý do. Mã S1/S2 là mã tham chiếu dự án, tự nó không quyết định ký hiệu actor.

## 2. S1 – Dịch vụ AI phân loại sự cố

[Đề bài](../topic.pdf) tr. 3 yêu cầu phân loại bằng văn bản, cho phép dùng bản đồ hoặc tọa độ mô phỏng, coi phân loại ảnh là phần bổ sung. Yêu cầu về tính năng chưa xác định ranh giới triển khai. [Tài liệu M1](../design/M1-tuan3-ai-phan-loai.md) và Hình 1 tuần 4 chọn S1 ngoài biên. [Sơ đồ kiến trúc](../report/diagrams/arch-tong-the.puml) có nút Python riêng và không vẽ một khung bao toàn bộ sản phẩm. Chỉ từ vị trí nút này chưa thể kết luận S1 ở trong hay ngoài.

**Đã chốt.** S1 hỗ trợ UC03 và do nhóm xây dựng, huấn luyện và đánh giá. Biên ứng dụng web tách dịch vụ Python khỏi phần web. Không gọi S1 là dịch vụ của bên thứ ba.

| Mức mô hình | Cách kiểm tra S1 |
|---|---|
| Use Case tổng quan | Đặt S1 ngoài khung ứng dụng web, nối với UC03. Phân loại văn bản là trách nhiệm hỗ trợ yêu cầu cứu hộ. |
| Phân tích BCE của ứng dụng web | Phân biệt actor S1 với lớp biên giao tiếp AI nằm trong ứng dụng. Kiểm tra trách nhiệm chuyển mô tả và tiếp nhận kết quả. |
| Thiết kế tích hợp | `IAiSubsystem` và `HttpAiSubsystem` thuộc Node. Bên nhận HTTP là dịch vụ Python. Tránh gắn cùng mã S1 cho cả hai đầu giao tiếp mà không giải thích. |
| Thiết kế riêng dịch vụ AI | Có thể mô tả handler, bộ phân loại và mô hình bên trong dịch vụ. Ghi rõ phạm vi khi đổi góc nhìn, tránh báo lỗi giả vì thấy lớp Python trong sơ đồ thiết kế. |

[Ứng dụng web](../../src/rescue-request/CreateRequestPage.tsx) gửi mô tả văn bản cho [Node](../../src/matching-ai/matching.api.ts) dòng 71–84. [HttpAiSubsystem](../../src/matching-ai/ai-subsystem.ts) gọi [Python](../../ai-service/serve.py) qua HTTP. Python trả loại sự cố, mức khẩn cấp và độ tin cậy. Node ánh xạ loại dịch vụ. Người gặp sự cố chọn công ty và gói. Ảnh hiện trường là đính kèm. AI không quyết định công ty nhận đơn.

**Điểm cần sửa khi duyệt hình.** [Sequence phân loại](../report/diagrams/seq-ai-classify.puml) dòng 32–33 đặt lệnh tìm công ty sau cả hai nhánh. [Mã UI](../../src/rescue-request/CreateRequestPage.tsx) dòng 92–104, 125–157 chỉ tìm khi đã có vị trí, ở bước chọn và đã có loại dịch vụ. Khi AI lỗi hoặc trả `OTHER` chưa có đề xuất, cần chờ người dùng chọn. Hai trường hợp này khác nhau, vì `OTHER` vẫn là kết quả AI hợp lệ. Nếu AI lỗi, dữ liệu khi gửi đơn có nguồn `MANUAL`.

## 3. Định vị, địa chỉ và bản đồ

**Đã chốt.** Trên hình tổng quan dùng một actor **S2 – Dịch vụ bản đồ và định vị**, hỗ trợ UC03 và UC14. Trong đặc tả, phân biệt bên cấp vị trí, bên cung cấp bản đồ nền, bên tra địa chỉ và bên tính tuyến. Trong thiết kế, chỉ rõ thành phần gọi và nguồn thực tế theo bảng sau. Mỗi kịch bản chỉ cần thể hiện những nguồn có tham gia.

| Bên cung cấp | Dữ liệu trao đổi và UC | Khi kiểm tra |
|---|---|---|
| Dịch vụ định vị của trình duyệt hoặc thiết bị | [LocationPicker](../../src/shared/ui/map.tsx) dòng 62–108 lấy tọa độ. UC03 tự yêu cầu, UC01 nhánh công ty và UC08 khi sửa có thể dùng nút lấy vị trí. | Nếu thất bại, người dùng chọn điểm. Địa chỉ tự nhập không thay được tọa độ hợp lệ theo [validateRequestDraft](../../src/rescue-request/rescue-validation.ts). |
| OpenStreetMap | [Bản đồ nền](../../src/shared/ui/map.tsx) dòng 14, 99, 136. UC01 công ty, UC03, UC08 có chọn điểm. UC04, UC09, UC10 hiển thị điểm đã biết. | Tải ảnh nền chưa chứng minh có theo dõi xe trực tiếp, lấy vị trí mới hay gọi tính tuyến. |
| Nominatim | UC03, [dịch vụ tra địa chỉ](../../src/matching-ai/reverse-geocode.ts) đổi tọa độ thành địa chỉ gần đúng khi cần. | Có cache, cho sửa tay. [UI](../../src/rescue-request/CreateRequestPage.tsx) dòng 64–89 giữ địa chỉ người dùng đã nhập. |
| OSRM | UC14 [ghép nối](../../src/matching-ai/matching.api.ts) dòng 33–68 và UC03 [tạo đơn](../../src/rescue-request/rescue-request.api.ts) dòng 19–61. Dịch vụ trả khoảng cách và thời gian lái. | [Bộ ước tính](../../src/matching-ai/maps-subsystem.ts) tính ETA. Dự phòng từng tuyến hoặc cả danh sách. Khi tạo đơn chỉ lấy khoảng cách từ kết quả. `MAPS_PROVIDER=offline` bỏ OSRM, không tắt mọi lời gọi bản đồ. |

Khi vẽ tổng quan, ưu tiên quan hệ có ý nghĩa với mục tiêu. Ở UC03 có trao đổi vị trí và tìm tuyến. Với UC01 nhánh công ty và UC08 có trao đổi để chọn vị trí trạm, cần nêu trong đặc tả tương ứng. Nếu chỉ tải nền để trình bày dữ liệu, có thể ghi ở thiết kế giao diện. Không tự nhân tất cả quan hệ của một vai trò tổng hợp sang từng dịch vụ chi tiết.

**Ca kiểm soát UC09.** [Màn hình điều phối](../../src/rescue-request/DispatchPage.tsx) dòng 190–219 hiển thị hai điểm, công ty nhập ETA. [API điều phối](../../src/rescue-request/rescue-dispatch.api.ts) nhận con số đó. Không có căn cứ buộc UC09 gọi OSRM, lấy vị trí mới hoặc yêu cầu AI phân loại lại. Không suy ra cổng thanh toán ngoài từ thao tác ghi nhận tiền.

## 4. Actor con người và quyền truy cập

**Đã chốt.** A0 “Người dùng đã đăng ký” là actor cha trừu tượng. A2, A3 và A4 kế thừa liên kết với UC02 từ A0. Trên sơ đồ tổng quan, vẽ ba đường generalization từ A2, A3, A4 với đầu tam giác rỗng ở A0. A1 “Khách” độc lập và liên kết với UC01.

[Đề bài](../topic.pdf) tr. 1–2 nêu ba nhóm người dùng. [Mã tài khoản](../../src/auth/auth-validation.ts) có ba giá trị vai trò. Hình tuần 4 còn biểu diễn khách và một actor cha trừu tượng. Các con số này đo các khái niệm khác nhau.

| Mã | Vai trò trong mô hình hiện có | UC và bằng chứng | Phản ví dụ cần bắt |
|---|---|---|---|
| A0 | Người dùng đã đăng ký, trừu tượng | UC02 dùng chung cho A2, A3, A4. [API đăng nhập](../../src/auth/auth.api.ts) dòng 50–65. | Gán UC03 cho A0 sẽ cho cả Admin và công ty thừa hưởng quyền tạo đơn. A0 không có nghĩa đã đăng nhập. |
| A1 | Khách thực hiện đăng ký | UC01, đăng ký cá nhân hoặc công ty. [Form](../../src/auth/RegisterPage.tsx) dòng 52–62, 81–104 và [kiểm tra loại tài khoản](../../src/auth/auth-validation.ts) dòng 14. | Không cho khách tự tạo ADMIN. Không vẽ A1 kế thừa A0 chỉ vì đăng ký có thể dẫn tới đăng nhập. |
| A2 | Người gặp sự cố, USER | UC03–07, UC14 tìm dịch vụ, UC09 duyệt hoặc từ chối giá và UC15 báo đã trả theo đơn của mình. [Phạm vi đơn](../../src/rescue-request/rescue-store.ts), [đánh giá](../../src/feedback-chat/review.api.ts) và [chat](../../src/feedback-chat/chat.api.ts). | Chỉ hủy khi Pending, kể cả lúc chờ duyệt giá. Không đánh giá đơn của người khác hoặc đánh giá lần hai. |
| A3 | Đại diện công ty cứu hộ, COMPANY | UC07–09 và UC15. A3 báo giá, có thể rút khi chờ duyệt và xác nhận nhận đủ sau cứu hộ. [Hồ sơ](../../src/company-management/company.api.ts) cho phép xem của mình. [Điều phối](../../src/rescue-request/rescue-dispatch.api.ts) yêu cầu đã duyệt và đúng đơn. | Chờ duyệt vẫn đăng nhập được. Trạng thái duyệt giới hạn thao tác, chưa tạo một vai trò nghiệp vụ mới. |
| A4 | Quản trị viên, ADMIN | UC10–UC12 và [UC13 – Quản lý tài khoản người dùng](../../src/company-management/admin.api.ts). | A4 không tham gia trò chuyện theo đơn. Tài khoản bị khóa là đối tượng bị quản lý, chưa có bằng chứng về một cuộc trao đổi trực tiếp trong thao tác khóa. |

Kiểm tra A0 chỉ có liên kết trực tiếp với UC02 và UC13 liên kết với A4. Nếu gán UC13 cho A0 thì A2 và A3 cũng thừa hưởng thao tác quản trị, trái với quyền trong API. [Form đăng ký](../../src/auth/RegisterPage.tsx) dòng 60–62 tự đăng nhập sau khi đăng ký. Đây là một bước của UC01. Xem [quyết định về quan hệ giữa các UC](use-case.md#5-những-mối-nối-dễ-suy-diễn-sai).

## 5. Phạm vi và điểm cần đồng bộ

- **UC13** liên kết với A4. [Điều kiện khóa công ty](use-case.md#2-đối-chiếu-các-mục-tiêu-hiện-có) đã được triển khai tại `f12d6b4`. [AD-04](../../src/company-management/UserManagementPage.tsx) hiển thị cảnh báo nếu còn đơn hoạt động.
- **Cẩm nang** là [nội dung tĩnh](../../src/feedback-chat/GuidePage.tsx) có tuyến công khai `/guide`. Không đủ căn cứ cho actor tư vấn cộng đồng. UC07 chỉ kết nối hai bên cùng đơn.
- **Sau cứu hộ**, A3 báo đã xử lý xong. A2 có thể báo đã trả. Khi A3 xác nhận đã nhận đủ, đơn hoàn tất và A2 có thể đánh giá. Bỏ bước xác nhận dịch vụ riêng theo [đặc tả hiện hành](uc09-thanh-toan.md#4-giá-chốt-và-xác-nhận-thanh-toán). A3 quản lý danh sách phương tiện trong UC08. Chưa thêm actor nhân viên hoặc lái xe.

## 6. Ca thử cho S1/S2

Mỗi hàng là một tình huống để đọc sơ đồ. Điều kiện chung cho ba hàng đầu là A2 có vị trí, mô tả hợp lệ và đang phân tích một yêu cầu mới. So với [bảng ánh xạ nhãn](../../src/matching-ai/incident-types.ts), [test API](../../src/matching-ai/matching.test.ts) dòng 107–150 và [test UI](../../src/rescue-request/ui-flow.ui.test.tsx) dòng 62–123. Test UI hiện có nhánh lỗi sau khi phân tích lại, chưa bao phủ riêng nhãn OTHER.

| Tình huống | Sơ đồ phù hợp | Phản ví dụ |
|---|---|---|
| S1 trả `FLAT_TIRE` | Node đề xuất `TIRE`. Có thể tra công ty ngay khi vào bước chọn. Khách được đổi dịch vụ. | Ép khách xác nhận lại loại dịch vụ trước mọi lượt tìm, hoặc AI tự gửi đơn. |
| S1 trả `OTHER` | Nhận định AI hợp lệ, chưa chọn dịch vụ. Chờ khách chọn trước khi tìm. Giữ nguồn `AI` khi gửi đơn. | Báo 503 hoặc tự đổi sang nguồn `MANUAL` chỉ vì chưa có loại dịch vụ. |
| S1 không phản hồi hoặc nhãn không hợp lệ | Chưa có nhận định. Xóa gợi ý cũ, chờ khách tự chọn, dùng nguồn `MANUAL` khi gửi. | Gọi tìm ngay với loại trống hoặc dùng lại công ty đã chọn ở lượt trước. |
| Định vị thất bại, nhập địa chỉ nhưng chưa chọn điểm | Yêu cầu bổ sung tọa độ. | Cho tìm công ty chỉ với địa chỉ. |
| Một trạm không có tuyến, trạm khác có tuyến | Dùng dự phòng cho đúng trạm thiếu tuyến. | Bỏ cả kết quả có tuyến. |
| UC09 đang nhận đơn, UI đang tải ảnh nền bản đồ | A3 cung cấp ETA. | Thêm lời gọi OSRM để bắt buộc tính lại ETA khi nhận đơn. |

## 7. Bằng chứng kiểm thử

Tại mốc trên, 17 ca Node đạt trong [auth.test.ts](../../src/auth/auth.test.ts), [matching.test.ts](../../src/matching-ai/matching.test.ts), [rescue.test.ts](../../src/rescue-request/rescue.test.ts) và [reverse-geocode.test.ts](../../src/matching-ai/reverse-geocode.test.ts). Dùng SQLite trong RAM và dịch vụ giả lập cục bộ. Thêm 7 ca [giao diện](../../src/rescue-request/ui-flow.ui.test.tsx) đạt với jsdom, API và bản đồ giả lập. Các ca này kiểm tra hành vi và quyền, không quyết định cách chọn biên UML. Chưa kiểm tra lại trình duyệt thật, AI Python thật hoặc dịch vụ bản đồ công khai ở lượt này.

## 8. R10 và biên ứng dụng web

[R10](exports/R10-kien-truc-tong-the.png) là sơ đồ thành phần của kiến trúc khách–chủ ở mốc `e7f9da3`. Gói **Ứng dụng web cứu hộ** gom ba thành phần trong biên đã chọn ở R01. Mũi tên nét đứt hướng từ bên sử dụng tới bên cung cấp. Một phụ thuộc vẫn chỉ có một mũi tên khi lời gọi có dữ liệu trả về. Xem [quy ước kiến trúc](quy-tac.md#arch-01-sơ-đồ-thành-phần).

| Bên sử dụng | Thành phần cung cấp | Căn cứ |
|---|---|---|
| React | API Node.js và Express | [Giao diện](../../src/auth/session.tsx) gửi yêu cầu HTTP qua `/api`. [Vite](../../vite.config.ts) chuyển tiếp trong môi trường phát triển. [Express](../../src/server.ts) phân tuyến tới các mô-đun nghiệp vụ. |
| React | Định vị trình duyệt, bản đồ nền OpenStreetMap | [Mã bản đồ](../../src/shared/ui/map.tsx) xin tọa độ qua Geolocation API và tải ô ảnh nền qua Leaflet. Hai khả năng này hoạt động độc lập. |
| Node.js | SQLite | [Máy chủ mở SQLite](../../src/shared/db.ts) qua `node:sqlite`. Đây là bộ máy lưu trữ nhúng trong tiến trình Node.js. [Tệp tải lên](../../src/auth/auth.api.ts) lưu riêng trên đĩa. |
| Node.js | Phân loại sự cố S1 | [Ứng dụng](../../src/matching-ai/ai-subsystem.ts) gọi `POST /classify` của [dịch vụ Python](../../ai-service/serve.py) do nhóm xây dựng. [Node.js](../../src/matching-ai/matching.api.ts) ánh xạ loại sự cố sang gợi ý dịch vụ. S1 ở ngoài biên web và có thể chạy trên cùng máy. |
| Node.js | Nominatim, OSRM | [Tra địa chỉ](../../src/matching-ai/reverse-geocode.ts) và [tính tuyến](../../src/matching-ai/maps-subsystem.ts) là hai việc riêng. OSRM cung cấp quãng đường và thời gian lái. Ứng dụng tính ETA. |

**Phạm vi hình.** S2 trên R01 tổng hợp bốn nguồn ở [mục 3](#3-định-vị-địa-chỉ-và-bản-đồ). R10 thể hiện mỗi nguồn ở đúng bên gọi. Một lần tìm có thể bỏ qua tính tuyến khi danh sách rỗng. Một phụ thuộc kiến trúc không bắt buộc mọi lượt xử lý đều gọi dịch vụ đó. Xem R11 cho tổ chức gói, R15–R16 cho giao diện phân hệ và R22 cho dữ liệu. [Bản kiến trúc cũ](../report/diagrams/arch-tong-the.puml) có thông tin phiên bản và số bảng theo mốc cũ, tránh dùng để suy ra cấu hình hiện tại.
