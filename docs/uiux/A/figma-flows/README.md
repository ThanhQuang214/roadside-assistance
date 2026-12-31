# Bản tham khảo cũ của bốn luồng

**Từ mốc 21, nhóm dùng [lưới Figma](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-2), [bộ mười sơ đồ ngoại tuyến](../luong/README.md) và [trang trình chiếu](../luong/index.html).** Bốn ảnh tại đây được giữ để đối chiếu. B không cần dựng lại flow trên Figma. Các mã và thao tác dưới đây vẫn dùng để rà prototype.

## Phần B cần kiểm tra

1. Trong Present, kiểm tra [H1, H2, H5, H6](../P6-DANH-GIA.md). Giới hạn nét bản đồ trong khung, ẩn chấm khi chưa có vị trí, giữ tên dịch vụ và nguồn vị trí khi sửa.
2. Cập nhật [tiến độ B](../../B/TIEN-DO.md) với phiên bản, link chạy S01 và trạng thái từng lỗi. Gửi ảnh UI Kit, màn hình đã sửa và nguồn ảnh trong `docs/uiux/B/exports/` để A cập nhật.

## Nội dung cần đúng

Bốn PNG dưới đây là bản tham khảo dựng cục bộ. Không cần cài plugin hay nhập JSON. Mã T01 là sơ đồ, T1 là nhiệm vụ thử với người dùng.

| Khung tham khảo | Nội dung cần thấy | Dùng khi nói |
|---|---|---|
| [U01 · User Flow](preview/U01.png) | Từ S01 qua S02, tách GPS đúng, sai và mất GPS. Cho đặt lại ghim, xem lại giá, mở lại đơn. Chú giải nét liền cho thao tác, nét đứt cho phản hồi tự động. | Slide 8, Hình 2.3 |
| [T01 · Task Flow](preview/T01.png) | Vị trí đúng, chọn An Phát. S01 → S02 → S03 → S03-L → S04-W. Dừng khi nhìn thấy mã #19, trước khi duyệt báo giá. | Slide 7, Hình 2.2 |
| [U02 · Wireflow](preview/U02.png) | Dùng [wireframe gốc](../../B/wireframe/) S02-E → G → V → M. Về G nếu sai cổng. Ghi rõ thao tác trên từng mũi tên. | Mở khi cần ở slide 10 |
| [U03 · Chuyển màn hình](preview/U03.png) | Phân biệt hai bước tạo yêu cầu, các trạng thái của S04, hộp thoại S04-D và thẻ S01-T mở lại S04-T. | Trả lời về điều hướng ở slide 9 |

Đối chiếu [luồng và danh mục màn hình](../P3-P4-MVP-LUONG.md) với [thiết kế](../../B/THIET-KE.md). U03 tham khảo cách nhóm bước của R12-A2, IT4490. R13-A3 chỉ cho biết bối cảnh phía công ty. Trong bản mẫu, Minh Long chỉ để so sánh. Gửi đơn qua An Phát. Nút quay lại ở S04-D chỉ đóng hộp thoại. Tổng 190.000 đ gồm 160.000 đ và 30.000 đ phụ phí. Chỉ tính 20 phút từ S04-T.

## Nếu được hỏi về U02

“Mai biết tên trường nhưng sợ thợ đến nhầm cổng. Khi mất GPS, Mai có thể đặt ghim, đọc lại mốc rồi đặt lại nếu sai. Sau khi xác nhận, điểm hẹn xuất hiện trên biểu mẫu. Nhóm muốn kiểm tra xem người thử có tự nhận ra và sửa được ghim sai trước khi tìm đội hay không.”

Liên hệ US1 → R1 → UC03 → T1. Căn cứ gồm P4 Flow IA design, slide 18 và 26, P4 User Flow IA, slide 20 và 60, P5 UI design, slide 79. [Bốn sơ đồ đang dùng](../so-do/) giữ nguyên đến khi A và B thống nhất thay. HTA và sitemap không cần vẽ lại.
