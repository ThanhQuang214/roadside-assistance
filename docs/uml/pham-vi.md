# Đối chiếu phạm vi sơ đồ

Hai bài trong thư mục cục bộ `docs/mau-bao-cao/` cho thấy cách các nhóm trình bày. Chưa có thang điểm IT4490 quy định số hình hoặc yêu cầu mỗi UC phải có đủ mọi loại hình. Đối chiếu dựa vào mục lục, tiêu đề trong nội dung, các hình đính kèm và một số hình xem trực tiếp. Số mục bên dưới là của từng mẫu.

- **A** là `Báo cáo cuối kỳ ITSS IT4945 - Nhóm 02 (1).docx`, nhóm làm ứng dụng học từ vựng. Mã môn trên tên tệp khác IT4490.
- **B** là `itss-20252.docx`, nhóm làm website quản lý chi tiêu. Có hình giao tiếp dưới từng mục UC dù không hiện thành mục lớn trong mục lục.

| Nội dung | A | B | Dự án tại `d49139a` và việc cần xác minh |
|---|---|---|---|
| Actor, Use Case tổng quan, đặc tả | 2.2–2.3 | 3.2.1–3.2.2, 3.3 | Hình 1 tuần 4 có 12 UC. Sau rà soát đã thêm UC13 cho A4, UC14 cho A2 và UC15 cho A2, A3. [Biên ứng dụng web và S1/S2 đã chốt](tac-nhan.md). Đã có [nguồn tổng quan 15 UC](tong-quan-use-case.puml) dựng mới, chưa thay thế ảnh tuần 4. |
| Phân rã Use Case | Không thấy mục riêng ở 2.2 | 3.2.3 | Kế hoạch nhóm có danh mục theo actor. Chỉ tách khi giúp đọc được mục tiêu và quan hệ. Tránh sao chép cách chia CRUD từ B. |
| Activity và quy trình | 2.4, có nhiều hình theo UC | 3.2.4, có hình quy trình phân làn | Chưa nhận diện được nguồn Activity UML chuyên biệt trong hai kho sơ đồ. Ưu tiên thảo luận luồng khách gửi → công ty nhận hoặc từ chối → xử lý → chờ thanh toán → hoàn tất, cùng nhánh khách hủy trước khi nhận. |
| BCE, Sequence, lớp phân tích | 3.1–3.3, có tổng hợp và hình theo UC | 4.1–4.6, độ chi tiết thay đổi theo UC | Có lớp phân tích tổng thể và các nguồn trình tự bên dưới. Rà xem vai trò, trách nhiệm và nhánh của sáu UC trọng tâm đã được thể hiện ở đúng mức chưa. |
| Communication | Chưa thấy mục riêng | Có ở 4.1, 4.2 và 4.6 | Chưa thấy nguồn riêng. Có thể thử cùng một kịch bản UC09 sau khi thống nhất sequence. Chưa có căn cứ nhân ra 12 bộ. |
| Kiến trúc, lớp thiết kế | 3.3, 4.1 | Chương 4 triển khai theo UC, 5.2 chia lớp theo nhóm chức năng | Có kiến trúc, gói, lớp tổng thể, hai subsystem và hai mẫu thiết kế. Kiểm tra ánh xạ lớp phân tích sang module thực tế. |
| Dữ liệu | 4.2 | 5.3.1–5.3.2 gồm khái niệm, logic và phần mô tả vật lý | Có ERD theo bảng và [schema](../contracts/schema.sql). Còn thiếu `users.is_locked`, `reviews.created_at` trên [ERD](../report/diagrams/erd.puml). Chưa có căn cứ bắt buộc ba hình riêng. |
| Chuyển màn hình | 5.3 | 5.1.3.3 | Ba hình A2, A3, A4. Cần kiểm tra màn hình dùng chung, khách và AD-04 trước khi xác nhận bao phủ. |

## Kho nguồn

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
