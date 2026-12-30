# Bàn giao Figma cho B

B phụ trách bố cục các luồng, bản bấm thử và ảnh xuất. A giữ nội dung nghiệp vụ, Word và tổng hợp đánh giá. Dùng [bản thiết kế nhóm](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV) cho prototype. B tự chọn cách vẽ. Có thể làm ngay trên Figma web. Bản thử trong Drafts của A có sai mã màn hình và thêm bước đánh giá ngoài phạm vi. Bỏ qua bản đó.

## Việc cần giao trước

1. Dựng **U01 và T01** để giải thích sự khác nhau giữa luồng có nhánh và một tác vụ. **U02** dùng để phóng to khi bảo vệ. **U03** là bản bổ sung để giải thích chuyển màn hình. Có thể dùng file Design riêng với hai trang User Flow và Task Flow nếu file nhóm hết chỗ. Giữ nguyên ba trang giao diện. A tự dọn vùng minh họa thừa trên trang 02.
2. Kiểm tra [H1, H2, H5, H6](../P6-DANH-GIA.md) trong Present. Giới hạn đường bản đồ trong khung, ẩn chấm khi chưa có vị trí, giữ tên dịch vụ khi gửi và giữ đúng nguồn vị trí khi quay lại. Ghi rõ lỗi đã sửa và lỗi còn lại. Không cần mở rộng thanh toán hay đánh giá dịch vụ.
3. Ghi link từng frame, link chạy từ S01, phiên bản và trạng thái vào [tiến độ B](../../B/TIEN-DO.md). Thử mở các link ở chế độ khách. Xuất PNG 2× U01, T01, U02, U03 và một ảnh tổng quan UI Kit vào `docs/uiux/B/exports/`. Nếu ảnh màn hình đã đổi, xuất riêng các ảnh đó kèm mã và nguồn. Khi có bản dùng được, cập nhật Git ngay để A ghép tài liệu.

## Nội dung cần đúng

Bốn PNG dưới đây là bản tham khảo dựng cục bộ. B tự dàn lại cho dễ đọc khi trình chiếu. Không cần cài plugin hay nhập JSON. Mã T01 là sơ đồ, T1 là nhiệm vụ thử với người dùng.

| Khung tham khảo | Nội dung cần thấy | Dùng khi nói |
|---|---|---|
| [U01 · User Flow](preview/U01.png) | Từ S01 qua S02, tách GPS đúng, sai và mất GPS. Cho đặt lại ghim, xem lại giá, mở lại đơn. Chú giải nét liền cho thao tác, nét đứt cho phản hồi tự động. | Slide 8, Hình 2.3 |
| [T01 · Task Flow](preview/T01.png) | Vị trí đúng, chọn An Phát. S01 → S02 → S03 → S03-L → S04-W. Dừng khi nhìn thấy mã #19, trước khi duyệt báo giá. | Slide 7, Hình 2.2 |
| [U02 · Wireflow](preview/U02.png) | Dùng [wireframe gốc](../../B/wireframe/) S02-E → G → V → M. Về G nếu sai cổng. Ghi rõ thao tác trên từng mũi tên. | Phóng to ở slide 10 |
| [U03 · Chuyển màn hình](preview/U03.png) | Phân biệt hai bước tạo yêu cầu, các trạng thái của S04, hộp thoại S04-D và thẻ S01-T mở lại S04-T. | Trả lời về điều hướng ở slide 9 |

Đối chiếu [luồng và danh mục màn hình](../P3-P4-MVP-LUONG.md) với [thiết kế](../../B/THIET-KE.md). U03 tham khảo cách nhóm bước của R12-A2, IT4490. R13-A3 chỉ cho biết bối cảnh phía công ty. Trong bản mẫu, Minh Long chỉ để so sánh. Gửi đơn qua An Phát. Nút quay lại ở S04-D chỉ đóng hộp thoại. Tổng 190.000 đ gồm 160.000 đ và 30.000 đ phụ phí. Chỉ tính 20 phút từ S04-T.

## Nói khi phóng to U02

“Mai biết tên trường nhưng sợ thợ đến nhầm cổng. Khi mất GPS, Mai có thể đặt ghim, đọc lại mốc rồi đặt lại nếu sai. Sau khi xác nhận, điểm hẹn xuất hiện trên biểu mẫu. Nhóm muốn kiểm tra xem người thử có tự nhận ra và sửa được ghim sai trước khi tìm đội hay không.”

Liên hệ US1 → R1 → UC03 → T1. Căn cứ gồm P4 Flow IA design, slide 18 và 26, P4 User Flow IA, slide 20 và 60, P5 UI design, slide 79. [Bốn sơ đồ đang dùng](../so-do/) giữ nguyên đến khi A và B thống nhất thay. HTA và sitemap không cần vẽ lại.
