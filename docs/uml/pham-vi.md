# Đối chiếu phạm vi sơ đồ

## Bàn giao UML và báo cáo

**Cách dùng.** Đọc các dòng liên quan đến phần sắp viết và mở nguồn ở cột cuối. Bảng này chỉ ghi điều cần lưu ý khi viết, chọn hình hoặc bảo vệ. Chi tiết nghiệp vụ nằm trong đặc tả được liên kết. Mốc đối chiếu code là `c46d90f`. Các nguồn UML có thể còn thay đổi trong checkout.

- **Phía UML** duy trì mỗi lưu ý ở một dòng. Giữ mã khi sửa, tăng số sau `v` khi đổi nội dung, trạng thái hoặc phiên bản hình. Thay nội dung cũ tại chỗ. Lịch sử đã commit nằm trong Git.
- **Phía báo cáo** ghi các mã và phiên bản đã đối chiếu cùng vị trí trong bản thảo tại nơi theo dõi tiến độ báo cáo. Dòng mới, thiếu vị trí hoặc khác phiên bản cần rà lại. Khi chưa có bản thảo, chỉ xác nhận đã đọc. Nếu có mâu thuẫn với đặc tả, mã hay mẫu, nêu mã và điểm lệch trước khi khẳng định.
- **Đã chốt** áp dụng cho nội dung. **Cần rà** là việc còn mở. **Chưa dùng hình** cảnh báo về ảnh cũ hoặc chưa duyệt. Chỉ ghi **Hình đã duyệt** khi có liên kết đến đúng ảnh, nguồn và mốc duyệt. Một quyết định đã chốt không tự duyệt ảnh đi kèm.

| Mã | Phần cần đọc | Trạng thái | Điều cần thể hiện hoặc tránh | Căn cứ |
|---|---|---|---|---|
| BIEN v1 | Phạm vi, kiến trúc | Đã chốt | Biên tổng quan là ứng dụng web React và Node.js. S1 ở ngoài biên dù nhóm xây dựng dịch vụ AI. S2 gộp bản đồ và định vị. Khi mô tả thiết kế, tách nguồn theo kịch bản. | [Tác nhân](tac-nhan.md) |
| UC-TQ v1 | Tổng quan, bảo vệ | Đã chốt | 15 UC. Quan hệ duy nhất giữa các UC là UC05 `«extend»` UC04 khi chủ đơn yêu cầu hủy lúc xem đơn Pending, kể cả đang chờ duyệt giá. Không áp dụng cho Chờ thanh toán. | [Điểm mở rộng](use-case.md#6-điểm-mở-rộng-của-uc04) |
| UC-CHIA v1 | Đặc tả, bảo vệ | Đã chốt | UC14 trả các lựa chọn hoặc kết quả rỗng. UC03 tạo mã đơn khi gửi thành công. UC08 giữ ba luồng riêng về gói và giá, phương tiện, hồ sơ và phạm vi. Công ty có thể chỉ thực hiện một luồng. | [Mục tiêu và luồng](use-case.md) |
| UC-HUY v3 | Đặc tả UC05 và UC09 | Đã chốt | R05 mô tả chủ đơn chủ động nêu lý do và hủy ở cả hai bước Pending (UC05). Hình phụ R06b mô tả khách từ chối báo giá, hệ thống ghi “Không đồng ý giá” (UC09, nhánh 4b). Cả hai kết thúc ở Cancelled. Không thêm quan hệ giữa UC05 và UC09. | [Điểm mở rộng](use-case.md#6-điểm-mở-rộng-của-uc04), [R05 và R06b](uc09.md#đối-chiếu-trình-tự-phân-tích), [đối chiếu trạng thái](uc09-thanh-toan.md) |
| DON v1 | Trình tự, trạng thái, UI, demo | Đã chốt | UC09 dừng ở AwaitingPayment. Khách báo đã trả vẫn chờ. Công ty xác nhận đã nhận đủ thì Paid và Completed cùng lúc, kể cả khi khách chưa báo. Bỏ bước “Đã nhận dịch vụ”. UC06 tùy chọn sau Completed. | [Đặc tả mục 4](uc09-thanh-toan.md#4-giá-chốt-và-xác-nhận-thanh-toán), [State](../../src/shared/state/rescue-request-state.ts) |
| QUAN-TRI v1 | Quản trị, thống kê, kiểm thử | Đã chốt | UC13 chặn khóa công ty còn đơn mở, gồm cả AwaitingPayment. UC12 tính tỷ lệ hoàn thành trên các đơn đã kết thúc. Không gọi chỉ số này là tỷ lệ phản hồi. | [Quản trị](../../src/company-management/admin.api.ts), [trạng thái mở](../../src/rescue-request/rescue-validation.ts) |
| ASTAH v2 | Nguồn hình, báo cáo và demo | Đã chốt | Dự án chung dùng Custom IT4490 cho phần tử mới. Chọn riêng màu theo nghiệp vụ. Mỗi lần tạo hoặc sửa sơ đồ, lưu đối tượng chỉnh sửa được trong dự án Astah chung và xuất ảnh từ chính bản đã lưu. Đối chiếu bằng mã R và phiên bản. Nếu còn thiếu bản chỉnh sửa được, ghi rõ và giữ trạng thái chưa duyệt. | [Quy trình và bộ màu](README.md#vẽ-và-bàn-giao-bằng-astah), [dự án Astah](astah/roadside-assistance.asta), [ảnh](exports/) |
| HINH-UC v8 | R01 (§1.3), R20, R21 (§3.4) | Hình đã duyệt | R01 giữ 15 UC, 7 tác nhân, 21 liên kết, 3 kế thừa và duy nhất UC05 mở rộng UC04. Mỗi UC chỉ hiện mã và tên. Điểm mở rộng ở đặc tả theo UC-TQ. R20 có hai bước trong cùng trạng thái Pending. Khách báo đã trả chỉ làm đổi trạng thái thanh toán ở R21. Công ty xác nhận đủ tiền thì cả hai đổi theo DON. Đã đối chiếu R20, R21 với R06 và R07. 03 đã kiểm tra chữ và nhãn extend ở cỡ chèn A4. | [Astah](astah/roadside-assistance.asta), [PNG R01](exports/R01-tong-quan.png), [PNG R20](exports/R20-vong-doi-don.png), [PNG R21](exports/R21-UC15.png), [mốc 03 kiểm tra A4](#kiểm-tra-a4-tại-96c5e51) |
| HINH-HD v4 | R02 (§1.4), quy trình cứu hộ | Hình đã duyệt | Ba làn theo một đơn, giả định tìm thấy gói còn hiệu lực khi gửi. Mỗi bước Pending xét phản hồi hợp lệ đầu tiên. Chỉ mở xem thì đơn vẫn chờ. Khách hủy hoặc từ chối giá dẫn tới Đã hủy, công ty từ chối hoặc rút báo giá dẫn tới Bị từ chối trên R20. Cả hai thứ tự xác nhận đều cần công ty xác nhận đủ tiền. Xem R04 và R03 cho kết quả rỗng và gói hết hiệu lực. Đã đối chiếu với R05–R07. 03 đã kiểm tra ở cỡ chèn A4. | [Astah](astah/roadside-assistance.asta), [PNG R02](exports/R02-quy-trinh-cuu-ho.png), [ACT-01 và STM-01](quy-tac.md#trạng-thái-quy-tắc), [mốc 03 kiểm tra A4](#kiểm-tra-a4-tại-96c5e51) |
| HINH-09 v5 | R05, R06, R06b, R07 (§2.1) | Hình đã duyệt | R05 thay ảnh UC05 cũ ở §2.1.2, có cả theo dõi và tải lại khi hủy xung đột. R06 là luồng chính UC09. R06b minh họa riêng 3a, 4b, 4c để đối chiếu. R07 chỉ đặt lượt khách báo trước trong `opt`. Cả bốn hình có đường trả về nét đứt theo [SEQ-03](quy-tac.md#seq-03-thông-điệp-trả-về). Nhãn trung gian có thể để trống. Giữ chiều rộng 17,4 cm cho R06, R06b và R07. Giới hạn duyệt ở bốn ảnh này. R09 đã đối chiếu tại HINH-BCE. R22 cần giữ giá và thanh toán trên đơn, tránh giả định nhập tiền và tạo PaymentRecord ở UC09. | [Astah](astah/roadside-assistance.asta), [R05](exports/R05-UC04-UC05.png), [R06](exports/R06-UC09.png), [R06b](exports/R06b-UC09.png), [R07](exports/R07-UC15.png), [truy vết và lớp](uc09.md#đối-chiếu-trình-tự-phân-tích), [mốc 03 kiểm tra A4](#kiểm-tra-a4-tại-96c5e51) |
| HINH-03 v3 | R03, R04 (§2.1) | Hình đã duyệt | R03 thay phần gửi đơn của ảnh cũ §2.1.1. Gợi ý từ S1 diễn ra trước khi tìm. R04 trả danh sách cặp công ty và gói, có thể rỗng. R03 kiểm tra gói trước và sau khi tính tuyến. Nếu gói hết hiệu lực, giữ thông tin sự cố và cho chọn lại. Chỉ ghi thành công mới có mã đơn Pending. 03 đã rà chữ và khung opt trên A4 rộng 17,4 cm. Duyệt riêng R04 và R03 cho bản thảo. Xem HINH-BCE cho R09. R19 được xét riêng. | [Astah](astah/roadside-assistance.asta), [R03](exports/R03-UC03.png), [R04](exports/R04-UC14.png), [trình tự và lớp](use-case.md#7-tìm-dịch-vụ-và-gửi-yêu-cầu), [mốc kiểm tra A4 của 03](#kiểm-tra-a4-cho-r04-và-r03) |
| HINH-DG v2 | R08 (§2.1), UC06 và UC11 | Hình đã duyệt | Chủ đơn đã hoàn tất có thể đánh giá một lần. Chỉ khi đủ điều kiện mới lưu đánh giá và tính lại điểm. Ẩn hoặc xóa nội dung không cấp lại lượt. 03 đã kiểm tra bản dựng A4 rộng 17,4 cm cho bản thảo. | [Astah](astah/roadside-assistance.asta), [R08](exports/R08-UC06.png), [quyền đánh giá](use-case.md#8-r08-và-quyền-đánh-giá), [mốc A4](#kiểm-tra-a4-cho-r08-và-r09) |
| HINH-BCE v2 | R09 (§2.2) | Hình đã duyệt | R09 hợp nhất 16 lớp của luồng cứu hộ từ tìm dịch vụ đến đánh giá. Giới hạn ở bảy UC trong §2.1 và bước gợi ý UC03. Giữ báo giá và thanh toán trên RescueRequest. Đọc trách nhiệm ở Definition. 03 đã kiểm tra bản dựng A4 rộng 17,4 cm cho bản thảo. | [Astah](astah/roadside-assistance.asta), [R09](exports/R09-lop-phan-tich.png), [bảng đối chiếu](use-case.md#9-r09-và-các-lớp-phân-tích), [CLS-01](quy-tac.md#cls-01-hợp-nhất-lớp-phân-tích), [mốc A4](#kiểm-tra-a4-cho-r08-và-r09) |
| HINH-KT v2 | R10 (§3.1), BV02 | Hình đã duyệt | Gợi ý đặt sau đoạn phân biệt S1 và S2, trước Bảng 3.1. Ứng dụng web dùng kiến trúc khách–chủ. Mũi tên phụ thuộc hướng về thành phần được dùng. SQLite nhúng ở phía Node.js. Python S1 do nhóm xây dựng, ngoài biên web. React dùng định vị và bản đồ nền, Node.js gọi tra địa chỉ và tính tuyến. 03 đã kiểm tra bản dựng A4 rộng 17,4 cm cho D03. | [Astah](astah/roadside-assistance.asta), [R10](exports/R10-kien-truc-tong-the.png), [truy vết kiến trúc](tac-nhan.md#8-r10-và-biên-ứng-dụng-web), [mốc A4](#kiểm-tra-a4-cho-r10) |
| HINH-STATE v2 | R18 (§3.4), UC05, UC09, UC15, UC06 | Hình đã duyệt | Đã chèn vào báo cáo và rà A4. R18 giải thích lớp nào xử lý thao tác trên đơn. Báo giá và duyệt giá cùng thuộc PendingState. complete() chỉ đưa đơn sang chờ tiền. AwaitingPaymentState nhận hai thao tác thanh toán. Context giữ một State hiện hành, còn một đối tượng State có thể được nhiều Context dùng chung nên quan hệ ghi `0..*`–`1`. Cây kế thừa dùng Shared Target Style theo slide 59. Xem R20 và R21 để đọc kết quả chuyển trạng thái. 03 đã chèn và rà Hình 3.3 ở trang 35 của bản hiện tại. | [Astah](astah/roadside-assistance.asta), [R18](exports/R18-state.png), [truy vết](#r18-và-r19-trong-thiết-kế-lớp), [State](../../src/shared/state/rescue-request-state.ts) |
| HINH-STRATEGY v3 | R19 (§3.4), R04, UC14 | Hình đã duyệt | Đã chèn vào báo cáo và rà A4. API lọc và tính tuyến trước khi xếp hạng từng cặp công ty và gói. CompanyMatcher giao việc xếp hạng cho một trong ba chiến lược. nearest xét quãng đường, weighted dùng ETA, điểm đánh giá và giá gói. Ba quan hệ Realization được tách thành ba đầu tam giác riêng để đọc được từng lớp implements IMatchingStrategy. Mỗi CompanyMatcher giữ đúng một chiến lược hiện hành. Một đối tượng chiến lược có thể được `0..*` CompanyMatcher tham chiếu. Bản v3 sửa lời giải thích bội số, ảnh giữ nguyên. 03 đã chèn và rà Hình 3.6 ở trang 38 của bản hiện tại. | [Astah](astah/roadside-assistance.asta), [R19](exports/R19-strategy.png), [truy vết](#r18-và-r19-trong-thiết-kế-lớp), [Strategy](../../src/shared/strategy/matching-strategy.ts) |
| HINH-ERD v2 | R22 (§3.5), schema và migration | Hình đã duyệt | Đã thay Hình 3.7 bản v1, chèn tại Hình 3.7 và rà ở cỡ A4 rộng 17,4 cm cùng chú thích §3.5. R22 v2 biểu diễn mô hình quan hệ SQLite bằng Class Diagram, gồm 11 bảng, 94 cột và 17 khóa ngoại. Hai liên kết tới users phân biệt chủ đơn và người duyệt giá. Khi có giá được duyệt, approved_by bằng user_id. Phân loại có thể thiếu loại dịch vụ gợi ý. Thanh toán nằm trên đơn. Xem [đối chiếu R22](#đối-chiếu-r11-và-r22). | [Astah](astah/roadside-assistance.asta), [R22](exports/R22-ERD.png), [schema](../contracts/schema.sql), [migration](../../db/migrations/V1__initial_schema.sql), [DM-01](quy-tac.md#dm-01-mô-hình-quan-hệ-trong-astah-uml) |
| HINH-PACKAGE v5 | R11 (§3.1), bảo vệ | Hình đã duyệt | Giữ nguyên PNG v2 và quyết định v3. 01 đã thấy ảnh khớp nguồn sau R10 và đoạn nêu hạn chế về mức độ phụ thuộc giữa các gói (coupling). Đã [rà A4](#rà-a4-cho-r11r16) ở trang 29. Khi bảo vệ, dùng một trong [ba cặp hai chiều](#đối-chiếu-r11-và-r22) theo DE slide 13. Mũi tên biểu diễn phụ thuộc mã nguồn, không suy ra vòng gọi khi chạy. | [Astah](astah/roadside-assistance.asta), [R11](exports/R11-package.png), [PKG-01](quy-tac.md#pkg-01-package-theo-import), [nguồn](../../src/) |
| HINH-UI v2 | R12–R14 (§3.2) | Hình đã duyệt | Đã kiểm tra nguồn và [rà A4](#rà-a4-cho-r11r16) ở trang 31–32. S02 và S03 cùng trang, tìm lại từ S04 về S03 bằng mã đơn cũ. Ba thẻ C-01 độc lập. C-02 tách xử lý xong và nhận đủ tiền theo DON v1. AD-01 minh họa thanh điều hướng chung của bốn trang quản trị. | [Astah](astah/roadside-assistance.asta), [R12](exports/R12-A2.png), [R13](exports/R13-A3.png), [R14](exports/R14-A4.png), [đối chiếu](#chuyển-màn-hình-r12r14), [router](../../src/main.tsx) |
| HINH-IF v2 | R15–R16 (§3.3) | Hình đã duyệt | Đã [rà A4](#rà-a4-cho-r11r16) ở trang 35–36 cùng Bảng 3.3. 03 cập nhật lại số hình và danh mục. R15 tách kết quả S1 khỏi gợi ý dịch vụ của Node.js. R16 chỉ dùng IMapsSubsystem cho tính tuyến. Thiếu một tuyến thì ước tính cho trạm đó, lỗi cả lời gọi thì ước tính cho cả danh sách. | [Astah](astah/roadside-assistance.asta), [R15](exports/R15-AI.png), [R16](exports/R16-ban-do.png), [đối chiếu](#giao-diện-r15-và-r16) |
| HINH-DESIGN v1 | R17 (§3.4.1) | Cần rà | Đã kiểm tra Astah và PNG. 03 rà A4 cùng bảng ánh xạ R09. R17 tập trung vào cuối UC09 và UC15. Hai trang dùng PaymentPanel và cùng gọi dispatchRouter. Hai trách nhiệm phân tích điều phối và thanh toán được thực hiện trong một router. Context dùng chung với R18. | [Astah](astah/roadside-assistance.asta), [R17](exports/R17-lop-thiet-ke.png), [ánh xạ 16 lớp](#r17-và-các-lớp-phân-tích-r09) |
| HINH-PL v2 | R23–R24, phụ lục D | Cần rà | Đã chốt đưa cả hai hình vào phụ lục D. 03 chèn và rà A4. R23 minh họa A3 chủ động ngừng cung cấp sau khi bị chặn xóa. R24 minh họa lần duyệt sau gặp xung đột và tải lại hồ sơ. Đã chốt lược R25 vì R06 và R09 đã thể hiện các trách nhiệm tương ứng. | [Astah](astah/roadside-assistance.asta), [R23](exports/R23-UC08.png), [R24](exports/R24-UC10.png), [kịch bản](#phụ-lục-uc08-và-uc10) |
| GIOI-HAN v2 | Đối chiếu đề bài, bảo vệ | Đã chốt | Nhóm giữ phạm vi hiện tại. Cẩm nang tĩnh và chat theo đơn, công ty tự bố trí xe và nhân viên, hoàn tất theo UC15, thống kê tỷ lệ hoàn thành. Tư vấn cộng đồng, gán xe và nhân viên cho đơn, xác nhận dịch vụ riêng và tỷ lệ phản hồi nằm ngoài phạm vi đã chọn. Nêu khác biệt khi đối chiếu đề, không mở thêm UC. | [Đối chiếu phạm vi](ra-soat-use-case.md#4-mục-tiêu-hỗ-trợ-và-yêu-cầu-chưa-được-chứng-minh) |

### Rà A4 cho R11–R16

Đã đối chiếu trực quan bản dựng LibreOffice 66 trang của 03 với sáu PNG trong [nguồn Astah](astah/roadside-assistance.asta) có tiền tố SHA-256 `dcf9fcae64f2`. R11 ở trang 29, R12 ở trang 31, R13 và R14 ở trang 32, R15 và R16 ở trang 35 và 36. Chú thích đi cùng hình, các đầu mũi tên và nhãn không bị che. Giữ nguyên kích thước khi dàn lại, nhất là chữ nhỏ ở R14 và R16. Lần duyệt này áp dụng cho sáu ảnh ở cỡ chèn đã xem.

**Việc còn lại cho 03.** DOCX chính tại lần rà có tiền tố `9AEB151D7EE7`, khác mốc `1AD83786C492` ghi ở D06. 22 PNG nhúng khớp nguồn, còn thiếu R17, R23 và R24. Hình 3.12 và 3.13 hiện đứng trước Hình 3.7. Danh mục hình trong DOCX thiếu các mục ứng với R11–R16. Sau khi chèn R17, đánh lại số theo thứ tự xuất hiện, cập nhật tham chiếu, danh mục và mã bản thảo. Dùng mã R để tra hình khi số trang thay đổi.

### Phụ lục UC08 và UC10

Hai hình trình tự phân tích chọn một kịch bản cho mỗi UC. Tên thông điệp diễn đạt trách nhiệm nghiệp vụ. Áp dụng [SEQ-03](quy-tac.md#seq-03-thông-điệp-trả-về) và dùng lại các thực thể của R09.

- **R23 · UC08, luồng 3a và ngoại lệ 5.2.** Công ty đã được duyệt đang quản lý một gói của mình. [API](../../src/company-management/company.api.ts) kiểm tra chủ gói và tìm đơn từng dùng gói, kể cả đơn đã kết thúc. Khi có đơn, yêu cầu xóa nhận 409. [Giao diện](../../src/company-management/CompanyManagePage.tsx) gợi ý ngừng cung cấp. Trong kịch bản này A3 chọn tiếp, gửi dữ liệu gói với isActive = false. Hệ thống kiểm tra lại quyền và dữ liệu trước khi cập nhật. Gói và lịch sử đơn được giữ lại. Hai luồng độc lập về phương tiện và hồ sơ xem [đặc tả UC08](use-case.md#3-ca-thử-nhóm-crud-cho-uc08).
- **R24 · UC10, ngoại lệ 6.1.** A4 đang xem hồ sơ chờ duyệt. Một quản trị viên khác đã xử lý trước khi A4 bấm duyệt. [API](../../src/company-management/admin.api.ts) chỉ cập nhật khi hồ sơ còn Pending. Nếu không có hàng nào thay đổi, API kiểm tra hồ sơ còn tồn tại để phân biệt xung đột 409 với lỗi 404. [AD-01](../../src/company-management/CompanyApprovalPage.tsx) báo xung đột và tải lại. Hình theo nhánh tải chi tiết thành công, lược lần làm mới danh sách chạy song song.

[Sáu ca kiểm thử công ty](../../src/company-management/company.test.ts) đạt với SQLite trong RAM, gồm chặn xóa gói có đơn và xử lý lại hồ sơ đã quyết định. Ca UC10 gửi yêu cầu lần hai tuần tự. Hai hình có 8 và 6 cặp gọi–trả về, đã kiểm tra chiều, thứ tự và thanh thực thi khi mở lại Astah.

**R25 · Đã chốt lược.** [R06](exports/R06-UC09.png) cho thấy thứ tự hai bên báo và duyệt giá. [R09](exports/R09-lop-phan-tich.png) đã chỉ ra hai giao diện cùng trao đổi với RescueDispatchController và bộ điều khiển tác động lên RescueRequest. Chưa có trách nhiệm mới cần làm rõ bằng Communication Diagram cho cùng kịch bản.

### R17 và các lớp phân tích R09

[R17](exports/R17-lop-thiet-ke.png) tập trung vào cuối UC09 và UC15. Theo CD slide 57 và [CLS-02](quy-tac.md#cls-02-lớp-thiết-kế-và-giao-diện), mũi tên nét đứt hướng về thành phần được dùng. Trên hình, các nhãn React, Express, module và type phân biệt thành phần giao diện, router, mô-đun và kiểu dữ liệu TypeScript. Các đường dẫn HTTP lược tiền tố `/api/rescue-requests` đã gắn trong [server.ts](../../src/server.ts).

| Lớp phân tích [R09](use-case.md#9-r09-và-các-lớp-phân-tích) | Thành phần thiết kế và điểm đối chiếu |
|---|---|
| RescueRequestForm, RescueRequestController | [CreateRequestPage](../../src/rescue-request/CreateRequestPage.tsx) gọi [rescueRouter](../../src/rescue-request/rescue-request.api.ts) để tạo đơn. Router này cũng phục vụ đọc và hủy đơn. |
| AIServiceBoundary, MapsBoundary, MatchingController | [matchingAiRouter](../../src/matching-ai/matching.api.ts) dùng IAiSubsystem cho gợi ý. Khi tìm, findCandidates dùng IEtaEstimator trước khi CompanyMatcher xếp hạng. IMapsSubsystem phục vụ tính tuyến qua MapsEtaEstimator. Xem R15, R16 và R19. |
| RescueDetailView, RescueDispatchView | [TrackRequestPage](../../src/rescue-request/TrackRequestPage.tsx) và [DispatchPage](../../src/rescue-request/DispatchPage.tsx) cùng dùng [PaymentPanel](../../src/rescue-request/PaymentPanel.tsx). Mỗi trang truyền hàm onConfirm để gọi API theo vai trò. |
| RescueDispatchController, PaymentController | [dispatchRouter](../../src/rescue-request/rescue-dispatch.api.ts) đảm nhiệm cả hai trách nhiệm. POST /:id/complete gọi transition với complete(). PUT /:id/payment gọi recordPayment, lấy vai trò từ phiên. |
| RescueRequest | [rescue-store.ts](../../src/rescue-request/rescue-store.ts) kiểm tra quyền xem và dựng dữ liệu trả về. [rescue-request-store.ts](../../src/shared/state/rescue-request-store.ts) nạp RescueRequestContext từ SQLite và lưu khi trạng thái cùng revision vẫn khớp. R17 dùng chung lớp Context với R18. |
| ReviewForm, ReviewController, Review | [ReviewForm](../../src/feedback-chat/reviews.tsx) gửi đánh giá. [reviewRouter](../../src/feedback-chat/review.api.ts) kiểm tra canReview(), lưu đánh giá và cập nhật điểm công ty trong giao dịch. |
| RescueCompany, RescueService, IncidentClassification | Đối chiếu [schema](../contracts/schema.sql) và R22 với rescue_companies, rescue_services và incident_classifications. [Hàm đọc đơn](../../src/rescue-request/rescue-store.ts) ghép dữ liệu thành company, service và classification. |

**Cách đọc UC15.** Sau complete(), đơn chờ thanh toán. Trong giao dịch, recordPayment chọn reportPayment() cho khách hoặc confirmPayment() cho công ty. Khách báo trước chỉ đổi trạng thái thanh toán thành Reported. Công ty xác nhận đủ tiền thì [AwaitingPaymentState](../../src/shared/state/rescue-request-state.ts) đặt Paid và Completed cùng lúc. Nếu đơn đã hoàn tất, yêu cầu thanh toán lặp trả lại đơn hiện tại. Xem [16 ca kiểm thử cứu hộ](../../src/rescue-request/rescue.test.ts) đã chạy tại `cf5f0fd` với SQLite trong RAM và bản đồ ngoại tuyến.

**Kiểu rút gọn trên hình.** Price là số hoặc null. PaymentStatus nhận Unconfirmed, Reported, Paid hoặc null. OptionalContext cho biết có thể không tìm thấy đơn. Đây là ký hiệu rút gọn của R17. Xem Definition trong Astah để tra kiểu đầy đủ và tham số hàm. Hình chỉ liệt kê các trường liên quan đến giá, thanh toán và kiểm tra phiên bản đơn.

### Giao diện R15 và R16

Theo IF slide 40–44 và [CLS-02](quy-tac.md#cls-02-lớp-thiết-kế-và-giao-diện), tam giác rỗng trên nét đứt hướng từ lớp triển khai tới giao diện. Hai lớp mang nhãn `«subsystem»` đại diện cho phần giao tiếp ở Node.js. Các ô `«external»` nằm ngoài biên web theo BIEN v1. Các thao tác hiển thị kiểu kết quả sau khi chờ lời gọi bất đồng bộ. Kiểu trả về đầy đủ có trong Definition của thao tác.

**R15 · Phân loại sự cố.** [Router Node.js](../../src/matching-ai/matching.api.ts) nhận mô tả dài 10–500 ký tự qua `POST /api/ai/classify`. [HttpAiSubsystem](../../src/matching-ai/ai-subsystem.ts) thực thi IAiSubsystem và chỉ gửi mô tả tới [S1](../../ai-service/serve.py) qua `POST /classify`. Kết quả gồm loại sự cố, mức khẩn cấp và độ tin cậy. Node.js [tra mã dịch vụ](../../src/matching-ai/incident-types.ts) theo loại sự cố. Nhãn OTHER hợp lệ nhưng không có mã gợi ý. Nếu S1 lỗi, quá hạn mặc định 5 giây hoặc trả nhãn lạ, Node.js trả 503 AI_UNAVAILABLE. [Khách](../../src/rescue-request/CreateRequestPage.tsx) có thể tự chọn dịch vụ hoặc đổi gợi ý.

**R16 · Bản đồ và vị trí.** Đọc ba nhóm phụ thuộc độc lập.

- [LocationPicker](../../src/shared/ui/map.tsx) dùng định vị của trình duyệt và bản đồ nền OpenStreetMap qua Leaflet. Khách có thể chọn điểm trên bản đồ khi định vị thất bại.
- Node.js nhận tọa độ tại `GET /api/location/address`. [reverseGeocode](../../src/matching-ai/reverse-geocode.ts) tra Nominatim khi cần. Địa chỉ gần đúng có thể sửa. Khi tra cứu lỗi, API trả 503 GEOCODING_UNAVAILABLE và khách có thể nhập tay.
- [MapsEtaEstimator](../../src/matching-ai/maps-subsystem.ts) giữ một tham chiếu công khai `maps` kiểu IMapsSubsystem. OSRM Table tính từ từng trạm đến cùng điểm sự cố. RouteResult trên hình viết gọn cho `(Route | null)[]` theo thứ tự đầu vào. Mỗi tuyến có quãng đường tính bằng km và thời gian lái tính bằng phút. Node.js tính ETA mặc định bằng cách làm tròn lên 10 + 1,5 × số phút lái. Thiếu tuyến nào thì [ước tính](../../src/shared/strategy/eta-estimator.ts) riêng cho trạm đó. Lỗi cả lời gọi hoặc quá hạn mặc định 3 giây thì ước tính cho toàn danh sách. Chế độ offline dùng trực tiếp cách ước tính này.

Đối chiếu tại `81e49d7` với [kiểm thử AI và tính tuyến](../../src/matching-ai/matching.test.ts) cùng [kiểm thử địa chỉ](../../src/matching-ai/reverse-geocode.test.ts). Sáu ca đạt với SQLite trong RAM và dịch vụ mô phỏng. Chưa kiểm tra dịch vụ thật trong lượt này.

### Chuyển màn hình R12–R14

Theo bài giảng IF, trang 4–5, slide 13–18, nét đứt chỉ chuyển màn hình đơn giản. Nét liền kèm nhãn chỉ dữ liệu chuyển sang màn tiếp theo. Hình thoi rỗng ở màn cha và nét liền tới hộp thoại cho biết người dùng phải đóng hộp thoại mới thao tác tiếp trên màn cha. Các hộp thoại đã rà dùng [showModal](../../src/shared/ui/modal.tsx). Trong Astah, mỗi hình dùng Class Diagram ẩn các ngăn thuộc tính và phương thức. Xem Definition của từng ô để tra đường dẫn và điều kiện.

Ba hình tập trung vào các đường đi chính từ [trang mặc định theo vai trò](../../src/auth/session.tsx). Khi đăng nhập từ một đường dẫn được bảo vệ, ứng dụng có thể quay lại đường dẫn đó. Hình lược bớt các liên kết quay về, đăng xuất và các mục điều hướng lặp lại.

- **R12 · A2.** Khách có thể mở [cẩm nang](../../src/feedback-chat/GuidePage.tsx) trực tiếp. Gọi cứu hộ từ đây cần đăng nhập với vai trò A2. [S02 và S03](../../src/rescue-request/CreateRequestPage.tsx) là hai bước tại `/requests/new`. Gửi thành công mới có mã đơn mới. Từ [S04](../../src/rescue-request/TrackRequestPage.tsx), tìm lại bằng mã đơn đã hủy hoặc bị từ chối của chính khách sẽ khôi phục sự cố ở S03 để chọn lại công ty và gói. Hộp thoại xem đánh giá ở S03 khác với biểu mẫu đánh giá tùy chọn trên S04 sau Completed. Chat và khối thanh toán nằm ngay trên trang.
- **R13 · A3.** Khi được duyệt, công ty có thể chọn độc lập ba thẻ hồ sơ và phạm vi, gói dịch vụ, phương tiện ở [C-01](../../src/company-management/CompanyManagePage.tsx) và mở [C-02](../../src/rescue-request/DispatchPage.tsx). Xác nhận xử lý xong đưa đơn sang AwaitingPayment. [Xác nhận đã nhận đủ tiền](../../src/rescue-request/PaymentPanel.tsx) mới kết thúc đơn, kể cả khi khách chưa báo đã trả.
- **R14 · A4.** [Thanh điều hướng chung](../../src/company-management/AdminShell.tsx) được minh họa một lần từ AD-01. Từ bất kỳ trang quản trị nào đều có thể chuyển thẳng sang các trang còn lại hoặc tài khoản cá nhân A-03. [AD-04](../../src/company-management/UserManagementPage.tsx) quản lý tài khoản người dùng, áp dụng QUAN-TRI v1 khi khóa công ty.

### Kiểm tra A4 tại 96c5e51

03 duyệt kỹ thuật tám PNG cho **bản thảo ngoại tuyến** từ [Astah](astah/roadside-assistance.asta) và [bản xuất](exports/) tại `96c5e51`. Căn cứ nghiệp vụ là [15 UC](use-case.md), [trình tự và các nhánh](uc09.md), [quy tắc thanh toán](uc09-thanh-toan.md) và kiểm thử mã `e4cb24c` (TC18, TC22, TC26, TC34–36, TC39). Đã xem từng trang A4 dọc trong bản dựng LibreOffice, kiểm tra nhãn, mũi tên, khung và mép ảnh. Mốc này giới hạn ở bản thảo, chưa xác nhận bản in từ Word hay khả năng đọc khi chiếu.

- R01 rộng 17,3 cm, đọc được chiều mở rộng từ UC05 về UC04. R02 rộng 15,9 cm, ba làn và các nhánh kết thúc nằm trong trang. Đặc tả bổ sung ngoại lệ khi không tìm được gói.
- R05 rộng 17,3 cm, tách xem với hủy. R06, R06b, R07 rộng 17,4 cm, mỗi hình một trang. Chữ ở các hình sáu đường sống sát ngưỡng đọc, tránh thu nhỏ. Nhánh 4b dừng ở Đã hủy, lượt báo của khách ở R07 là tùy chọn.
- R20 rộng 16,3 cm, R21 rộng 15,5 cm. Đối chiếu hai bước Pending, trường hợp Reported vẫn chờ và trường hợp công ty xác nhận trước. Kiểm tra lại khi thay ảnh, đổi khổ hoặc đổi cỡ chèn.

### Kiểm tra A4 cho R04 và R03

03 duyệt kỹ thuật [R04](exports/R04-UC14.png) rồi [R03](exports/R03-UC03.png) cho bản thảo, mỗi hình rộng 17,4 cm, một trang A4 dọc. Bản dựng LibreOffice đọc được các nhãn và hai khung điều kiện lồng nhau, không thu nhỏ thêm. Mốc đối chiếu theo tiền tố SHA-256 của [Astah](astah/roadside-assistance.asta) `55dbab8bec84`, R04 `bca5f03e1214`, R03 `a44f1c48e89d`. Tám ảnh ở mốc trước giữ nguyên.

Theo [UC03 và UC14](use-case.md#7-tìm-dịch-vụ-và-gửi-yêu-cầu) và TC09–14 tại `e4cb24c`, danh sách rỗng bỏ tra tuyến, gói không hợp lệ bỏ tạo đơn. Hai lần đọc giá diễn ra trong cùng lượt gửi. Không suy ra giữ giá niêm yết từ lúc tìm.

### Kiểm tra A4 cho R08 và R09

03 duyệt kỹ thuật cho bản thảo D02, mỗi ảnh một trang dọc, rộng 17,4 cm trong bản dựng LibreOffice. Tiền tố SHA-256 của [Astah](astah/roadside-assistance.asta) `e3045a99c9d4`, [R08](exports/R08-UC06.png) `c732337e19df`, [R09](exports/R09-lop-phan-tich.png) `df14ad610d0e`. R08 đọc được điều kiện trong khung opt và các đường trả về. Đối chiếu [quyền đánh giá](../../src/feedback-chat/review.api.ts), TC24, TC34. R09 đọc được tên và vai trò 16 lớp, các liên kết không cắt chữ. Bố cục chỉ áp dụng cho bản thảo, chưa duyệt hình R17–R19.

Trong bảng đặc tả Word, nhánh UC09 dùng số thập phân. Hình R06b giữ ký hiệu của [đặc tả UML](uc09.md). Đối chiếu 3.1 với 3a, 4.2 với 4b, 4.3 với 4c. Phạm vi hủy theo UC05 không đổi.

### Kiểm tra A4 cho R10

03 duyệt kỹ thuật [R10](exports/R10-kien-truc-tong-the.png) cho §3.1 bản D03, sau phần giới thiệu S1, S2. Tiền tố SHA-256 của [Astah](astah/roadside-assistance.asta) `98b349c9ece6`, PNG `8aee688f07bc`. Bản dựng A4 dọc trong LibreOffice ở 17,4 cm đọc được nhãn, biên và bảy đầu mũi tên. Đã đối chiếu [bên gọi trong mã](tac-nhan.md#8-r10-và-biên-ứng-dụng-web). React dùng ba thành phần, API dùng bốn. S1 thuộc sản phẩm nhưng ngoài biên web. Hình không quy định số máy triển khai. Khi trích lên slide, giữ cả hai đầu của mỗi quan hệ cần giải thích.

### R18 và R19 trong thiết kế lớp

**R18 · State.** [RescueRequestContext](../../src/shared/state/rescue-request-state.ts) giữ dữ liệu của một đơn và chuyển lời gọi cho đối tượng RescueState hiện hành. BaseState cung cấp hành vi mặc định cho 11 thao tác. Lớp này từ chối thao tác không hợp lệ và trả về false khi xét quyền đánh giá. Hình chỉ hiện phương thức hỗ trợ `deny` ở BaseState và các thao tác được ghi đè ở bảy lớp con. CancelledState và RejectedState giữ nguyên hành vi mặc định.

- [R05](exports/R05-UC04-UC05.png), [R06](exports/R06-UC09.png), [R06b](exports/R06b-UC09.png). Báo giá giữ nguyên Pending. Chủ đơn duyệt đúng giá mới chuyển sang Accepted. Khách hủy hoặc từ chối giá dẫn đến Cancelled. Công ty từ chối hoặc rút báo giá dẫn đến Rejected.
- [R07](exports/R07-UC15.png), [R20](exports/R20-vong-doi-don.png), [R21](exports/R21-UC15.png). InProgressState.complete đưa đơn sang AwaitingPayment và đặt thanh toán ở Unconfirmed. reportPayment chỉ đổi thanh toán sang Reported. confirmPayment từ một trong hai tình huống này ghi Paid, Completed và thời điểm hoàn tất. CompletedState.canReview chỉ xét điều kiện trạng thái. [R08](exports/R08-UC06.png) còn kiểm tra chủ đơn và lượt đã đánh giá.

**R19 · Strategy.** Ở [R04](exports/R04-UC14.png), ứng viên là một cặp công ty và gói. [findCandidates](../../src/matching-ai/matching.api.ts) lọc theo điều kiện cung cấp dịch vụ và bán kính đường chim bay, sau đó lấy quãng đường và ETA. API khởi tạo CompanyMatcher theo lựa chọn của từng lần tìm, mặc định là nearest. Lớp có hỗ trợ setStrategy. Trong luồng này API truyền chiến lược qua hàm khởi tạo. match gọi rank để nhận một danh sách mới.

| Chiến lược | Tiêu chí đầu tiên | Khi bằng nhau |
|---|---|---|
| nearest | Quãng đường ngắn hơn | Giá gói thấp hơn |
| rating | Điểm cao hơn, chưa có đánh giá xếp cuối | Nhiều lượt hơn, rồi gần hơn |
| weighted | Điểm tổng hợp cao hơn. Trọng số mặc định của ETA, điểm đánh giá và giá gói lần lượt là 0,5, 0,3 và 0,2 | Gần hơn |

**Kiểm tra R18 và R19.** Tại `7daabdb`, chạy riêng 13 ca [State](../../src/shared/state/rescue-request-state.test.ts) và [Strategy](../../src/shared/strategy/matching-strategy.test.ts), cả 13 đạt. Mở lại mô hình, kiểm tra quan hệ và chữ ký theo [CLS-02](quy-tac.md#cls-02-lớp-thiết-kế-và-giao-diện). R18 và R19 giữ nguyên ảnh đã được 03 rà ở Hình 3.3 và 3.6.

### Đối chiếu R11 và R22

**R11 · Phụ thuộc giữa các gói.** Đối chiếu lại tại `1650947` trên 52 tệp TS và TSX của React và Node.js, bỏ tệp kiểm thử và khởi tạo kiểm thử. Năm gói nghiệp vụ và shared có 18 phụ thuộc có hướng theo khai báo nhập và xuất lại, kể cả kiểu dữ liệu. Mũi tên trỏ từ gói sử dụng tới gói cung cấp. Definition trên từng đường ghi các tệp liên quan. Ở mức gói có ba cặp phụ thuộc hai chiều.

- [auth](../../src/auth/auth.api.ts) tra hồ sơ công ty. [company-management](../../src/company-management/company.api.ts) dùng kiểm tra quyền bên auth.
- [rescue-request](../../src/rescue-request/rescue-request.api.ts) dùng dịch vụ bản đồ. [matching-ai](../../src/matching-ai/matching.api.ts) dùng validateLocation bên rescue-request.
- [rescue-request](../../src/rescue-request/TrackRequestPage.tsx) dùng ChatPanel của feedback-chat. [feedback-chat](../../src/feedback-chat/chat.api.ts) đọc đơn để kiểm tra quyền tham gia. Hai chiều này nằm ở hai phía giao diện và máy chủ.

**Lưu ý cho §3.1 và hỏi đáp.** Bài 04 Identify Design Elements, tr. 4, slide 13 khuyến nghị tránh phụ thuộc chéo. Khi hai gói dùng lẫn nhau, thay đổi giao diện của một bên có thể buộc bên kia sửa theo, khiến việc thay thế hoặc kiểm thử riêng từng gói khó hơn. Ví dụ, giao diện theo dõi đơn dùng ChatPanel, còn API chat đọc đơn để xác minh quyền. Hai mũi tên này xuất phát từ các tệp khác nhau. Giữ đúng hiện trạng khi trình bày và nêu giới hạn trên. Nhóm chưa quyết định thay đổi mã để tách gói.

**R22 · Mô hình quan hệ.** Dựng riêng [schema](../contracts/schema.sql) và [V1](../../db/migrations/V1__initial_schema.sql) trên hai SQLite trong bộ nhớ. Cột, khóa ngoại và các nhóm duy nhất khớp nhau. Đối chiếu từng cột, kiểu, khóa và hai đầu liên kết sau khi mở lại Astah. PK là khóa chính, FK là khóa ngoại, UQ trên hình đánh dấu cột duy nhất riêng lẻ. Riêng rescue_vehicles có ràng buộc duy nhất theo cặp (company_id, plate_number), ghi trong Definition của bảng. Ảnh ẩn kiểu cột để dễ đọc.

- Khóa request_id trong incident_classifications cho phép mỗi đơn có tối đa một kết quả. Bội số SQL là `0..1` dù luồng gửi đơn ghi kèm kết quả phân loại. suggested_service_type_id và approved_by có thể rỗng.
- reviews.request_id duy nhất. Khi xóa đánh giá, [nghiệp vụ kiểm duyệt](../../src/company-management/admin.api.ts) ghi dấu ở deleted_review_requests để giữ giới hạn một lượt. Hai khóa ngoại riêng lẻ chưa thể hiện điều kiện loại trừ này.

**Mốc xuất v2.** Tiền tố SHA-256 của Astah `53b4b891decb`, R11 `afbaff33e82b`, R22 `e03506e1182d`. Xuất lại 17 ảnh và so từng byte với nguồn, 15 hình ngoài R11 và R22 giữ nguyên. R11 còn ba giao điểm có cầu nối. R22 dùng trang dọc, cần rà lại chữ khi chèn rộng 17,4 cm.

## Thứ tự rà sơ đồ

**Đã chốt 25 hình.** Thân bài có 23 PNG (R01–R22 và R06b), phụ lục D có R23–R24. Sau khi 03 dàn trang, đối chiếu HINH-DESIGN v1 và HINH-PL v2 với A4, kiểm tra lại số hình, danh mục và tham chiếu chương 3.

Mã R theo kế hoạch của 03. Có 14 hình ưu tiên (P1) và 8 hình rà sau (P2) trong thân bài dự kiến. Số lượng có thể thay đổi theo giá trị giải thích của từng hình. Tình trạng duyệt xem bảng trên.

| Đợt | Hình và nguồn xuất phát | Điều cần kiểm tra |
|---|---|---|
| 1 · P1 | R01, R02, R20, R21 trong [bộ nguồn UML](./) | Đối chiếu mục tiêu, bên quyết định và kết quả của từng nhánh trên cùng một đơn. Hình hoạt động giải thích ai làm gì, hình trạng thái giải thích lúc nào đơn hoặc thanh toán đổi trạng thái. |
| 2 · P1 | R06 thay [trình tự UC09 cũ](../report/diagrams/seq-uc09-dieu-phoi.puml), R07 dựng mới theo [UC15](uc09-thanh-toan.md), R05 theo [UC04 và UC05](use-case.md#6-điểm-mở-rộng-của-uc04) | Dùng UC09 làm ca thử. Phân biệt hành động, điều kiện và phản hồi khi đơn đã đổi. Nối UC09 với UC15 tại Chờ thanh toán. Rà hai thứ tự xác nhận. |
| 3 · P1 | R04 tách từ [tìm dịch vụ](../report/diagrams/seq-matching-maps.puml), R03 theo [gửi yêu cầu](../design/M2-tuan2-yeu-cau-cuu-ho.md), [R08 đánh giá](use-case.md#8-r08-và-quyền-đánh-giá), R09 rà [lớp phân tích](../report/diagrams/class-analysis-tong-the.puml) | Tìm kiếm không tạo đơn. So R03 và R05 với hình trong bản thảo. Xác định đối tượng giao tiếp, điều khiển và thực thể (BCE) từ các trình tự rồi tổng hợp R09. |
| 4 · P1 | R10 [kiến trúc](tac-nhan.md#8-r10-và-biên-ứng-dụng-web), R18 [State](exports/R18-state.png), R19 [Strategy](exports/R19-strategy.png), R22 [mô hình quan hệ](exports/R22-ERD.png) | Kiểm tra biên web, trách nhiệm từng lớp khi chuyển trạng thái và xếp hạng. Đối chiếu dữ liệu giá, thanh toán, hoàn tất và đánh giá với [schema](../contracts/schema.sql) và [migration](../../db/migrations/). |
| 5 · P2 | R11 [gói](exports/R11-package.png), R12–R14 chuyển màn hình, R15–R16 giao diện AI và bản đồ, R17 lớp thiết kế từ [kho hình cũ](../report/diagrams/) | Đối chiếu quyền đánh giá, phụ thuộc module, điều hướng thật của ba vai trò, dữ liệu qua biên hệ thống và ánh xạ từ R09. R08 đã dựng cùng R09 ở đợt 3. |
| Phụ lục | R23 [UC08](exports/R23-UC08.png), R24 [UC10](exports/R24-UC10.png) | [Hai ngoại lệ và lý do lược R25](#phụ-lục-uc08-và-uc10). |

Giữ nguồn chỉnh sửa được cho ba cụm có thể trích sang khung 16:9 sau này gồm R10, R04 cùng R19, R20 cùng R21.

## Đối chiếu hai mẫu báo cáo

Hai bài trong thư mục cục bộ `docs/mau-bao-cao/` cho thấy cách các nhóm trình bày. Chưa có thang điểm IT4490 quy định số hình hoặc yêu cầu mỗi UC phải có đủ mọi loại hình. Đối chiếu dựa vào mục lục, tiêu đề trong nội dung, các hình đính kèm và một số hình xem trực tiếp. Số mục bên dưới là của từng mẫu.

- **A** là `Báo cáo cuối kỳ ITSS IT4945 - Nhóm 02 (1).docx`, nhóm làm ứng dụng học từ vựng. Mã môn trên tên tệp khác IT4490.
- **B** là `itss-20252.docx`, nhóm làm website quản lý chi tiêu. Có hình giao tiếp dưới từng mục UC dù không hiện thành mục lớn trong mục lục.

| Nội dung | A | B | Dự án tại `d49139a` và việc cần xác minh |
|---|---|---|---|
| Actor, Use Case tổng quan, đặc tả | 2.2–2.3 | 3.2.1–3.2.2, 3.3 | Hình 1 tuần 4 có 12 UC. Sau rà soát đã thêm UC13 cho A4, UC14 cho A2 và UC15 cho A2, A3. [Biên ứng dụng web và S1/S2 đã chốt](tac-nhan.md). Đã có [nguồn tổng quan 15 UC](tong-quan-use-case.puml) dựng mới, chưa thay thế ảnh tuần 4. |
| Phân rã Use Case | Không thấy mục riêng ở 2.2 | 3.2.3 | Kế hoạch nhóm có danh mục theo actor. Chỉ tách khi giúp đọc được mục tiêu và quan hệ. Tránh sao chép cách chia CRUD từ B. |
| Activity và quy trình | 2.4, có nhiều hình theo UC | 3.2.4, có hình quy trình phân làn | Hai kho cũ chưa có nguồn Activity UML chuyên biệt được nhận diện. Đã bổ sung [bản thử R02](hoat-dong-cuu-ho.puml) cho khách, ứng dụng và công ty. |
| BCE, Sequence, lớp phân tích | 3.1–3.3, có tổng hợp và hình theo UC | 4.1–4.6, độ chi tiết thay đổi theo UC | Có lớp phân tích tổng thể và các nguồn trình tự bên dưới. Rà xem vai trò, trách nhiệm và nhánh của sáu UC trọng tâm đã được thể hiện ở đúng mức chưa. |
| Communication | Chưa thấy mục riêng | Có ở 4.1, 4.2 và 4.6 | Đã chốt [lược R25](#phụ-lục-uc08-và-uc10) sau khi đối chiếu R06 và R09. |
| Kiến trúc, lớp thiết kế | 3.3, 4.1 | Chương 4 triển khai theo UC, 5.2 chia lớp theo nhóm chức năng | Có kiến trúc, gói, lớp tổng thể, hai subsystem và hai mẫu thiết kế. Kiểm tra ánh xạ lớp phân tích sang module thực tế. |
| Dữ liệu | 4.2 | 5.3.1–5.3.2 gồm khái niệm, logic và phần mô tả vật lý | Có ERD theo bảng và [schema](../contracts/schema.sql). Còn thiếu `users.is_locked`, `reviews.created_at` trên [ERD](../report/diagrams/erd.puml). Chưa có căn cứ bắt buộc ba hình riêng. |
| Chuyển màn hình | 5.3 | 5.1.3.3 | Ba hình A2, A3, A4. Cần kiểm tra màn hình dùng chung, khách và AD-04 trước khi xác nhận bao phủ. |

## Kho nguồn

22 hình cũ và 22 hình dự kiến cho thân bài khác nhau về thành phần. Ví dụ, kho cũ có trình tự nhắn tin nhưng thiếu Activity R02 và trình tự thanh toán R07.

[PlantUML](../report/diagrams/) có 22 cặp nguồn và PNG, hai include. Git ghi nhận ThanhQuang214 trong ba commit `130d9bd` (sequence, lớp phân tích), `df8c55a` (kiến trúc và thiết kế), `ec576f5` (chuyển màn hình). Gồm 9 sequence, 6 hình lớp, 3 hình chuyển màn hình, 1 kiến trúc, 1 gói, 1 ERD, 1 máy trạng thái.

[Mermaid](../design/) có 35 khối trong Markdown, gồm 15 sequence, 12 hình lớp, 7 flowchart và 1 máy trạng thái. Một số hình cùng mô tả một luồng ở hai mức. Không cộng số hình để suy ra số UC đã duyệt.

| UC | Nguồn trình tự tìm thấy | Lưu ý |
|---|---|---|
| 01–02 | [M2 tuần 1](../design/M2-tuan1-xac-thuc.md) §2.1–2.2 | Có Mermaid. Không có cặp PlantUML riêng trong bộ 22 hình. |
| **03** | [M2 tuần 2](../design/M2-tuan2-yeu-cau-cuu-ho.md) §2.1, `seq-ai-classify`, `seq-matching-maps` | Hai hình subsystem chỉ bao phủ một phần UC. |
| 04 và **05** | [M2 tuần 2](../design/M2-tuan2-yeu-cau-cuu-ho.md) §2.2 | Theo dõi và hủy chung một hình Mermaid. Tìm bản riêng của UC05 nếu còn. |
| **06**, 07 | [Đánh giá](../design/M2-tuan3-danh-gia.md), [chat](../design/M4-tuan3-chat-cam-nang.md), `seq-uc06`, `seq-uc07` | Phân biệt gửi thành công, gửi lỗi và nhận tin định kỳ. |
| **08**, **10** | [M3 tuần 1](../design/M3-tuan1-cong-ty-admin.md) §2.1–2.3, `seq-uc08`, `seq-uc10` | UC08 có hai khối Mermaid. Giữ một UC08 trên tổng quan. Kiểm tra ba luồng gói, phương tiện và hồ sơ khi đi vào chi tiết. |
| **09** | [M3 tuần 2](../design/M3-tuan2-dieu-phoi.md) §2, `seq-uc09` | [Ca thử đầu tiên](uc09.md). Hai nguồn có khác biệt về thanh toán. |
| 11–12 | [M3 tuần 3](../design/M3-tuan3-thong-ke-kiem-duyet.md), `seq-uc11`, `seq-uc12` | Kiểm tra nhánh lỗi kiểm duyệt và thống kê. |
| 13 | Chưa thấy sequence riêng cho quản lý tài khoản trong hai kho hình | A4 dùng [AD-04](../../src/company-management/UserManagementPage.tsx). Khi sửa hình, bổ sung UC13 ở tổng quan và AD-04 ở [chuyển màn hình A4](../report/diagrams/screen-a4.puml). |
| 14 | [Ghép nối và tính tuyến](../report/diagrams/seq-matching-maps.puml) | Đối chiếu phần tìm kiếm với UC14, tách khỏi thao tác tạo đơn trong UC03. |
| 15 | [Trạng thái thanh toán](xac-nhan-thanh-toan.puml) | Thay luồng nhập tiền cũ của UC09 bằng xác nhận trên giá đã duyệt. Kiểm tra C-02 và S04. |

Chữ đậm đánh dấu sáu UC tô màu trong Hình 1 của bản tiến độ tuần 4. [Kế hoạch nhóm](../../kehoach.md) cũng nêu sáu UC cốt lõi. UC15 kết thúc đơn khi A3 xác nhận đã nhận đủ. UC06 tùy chọn sau đó. Tư vấn cộng đồng và điều phối cụ thể cần đối chiếu [đề bài](../topic.pdf) §3.3–4.2 với phạm vi đã thống nhất. Không tự bổ sung actor, chức năng hay đánh số UC mới.
