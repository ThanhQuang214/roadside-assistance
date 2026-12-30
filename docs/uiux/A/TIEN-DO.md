# A · Nghiên cứu, luồng và báo cáo

## Hiện tại · Kiểm tra trực tiếp Figma sau 0a8aec0

A đã được chủ file cấp quyền sửa theo xác nhận của A. Codex đã kết nối tài khoản A qua Figma MCP và dùng `use_figma` ở chế độ chỉ đọc để đối chiếu file thật với [plugin tách trang](../B/figma/code.js). Đã xem ảnh S01, S02-E, S03-C và kiểm tra liên kết giữa các frame. Không thay đổi thiết kế. B vẫn phụ trách chỉnh Figma theo phân công hiện tại.

| Trang thật | Kết quả và việc còn mở |
|---|---|
| [01 · Hi-fi & Prototype](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=0-1) | 17 frame. Đếm được 42 tương tác trên các frame và lớp con, đều có đích trong 17 frame. B từng ghi 44 liên kết. Chưa có danh sách cũ để kết luận mất liên kết. [P4](P3-P4-MVP-LUONG.md) đã ghi đường sửa và đổi dịch vụ. |
| [02 · Wireframe.](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=20-405) | Có 14 hình chữ nhật chứa ảnh, thiếu S02-P, S03-C và S03-B so với 17 frame hi-fi. Dấu chấm cuối tên trang làm plugin dừng ở kiểm tra trang lạ. Chỉ đổi tên rồi chạy lại sẽ giữ 14 ảnh và tạo thêm 17 frame có thể chồng lên ảnh. Cần tách vùng hoặc lưu bản cũ trước khi dựng thêm. |
| [03 · UI Kit](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=20-406) | 10 component. Map/LocationPicker và 9 instance trên trang hi-fi đều đang tắt Clip content. Chấm xanh vẫn hiện ở S02-E. |

**Ưu tiên trước P6.** Xử lý H1, H2 và kiểm tra H5–H6 trong [phiếu rà nội bộ](P6-DANH-GIA.md). Khi demo đơn #19, giữ dịch vụ mặc định và chạy nhánh đặt ghim. Các mục bên dưới mô tả những lần bàn giao trước.

## Đối chiếu bài giảng sau bbdf7e3

**B lưu ý khi ghép slide.** A xem được bản Figma v1 trên Chrome. Thanh công cụ hiện “Ask to edit”. Nếu cần A cùng sửa, chủ file cấp Can edit cho tài khoản A. B vẫn phụ trách Figma. Slide 5 dùng [lời giải thích đã sửa](NOI-DUNG-SLIDE.md) về UC09 bước 3–5 và UC04. Slide 10 giữ nhãn kế hoạch thử.

| Đối chiếu | Thay đổi và phần chưa hoàn tất |
|---|---|
| P1 mục 3–5 và *P1 Problem discovery* slide 55 | [P1](P1-NGUON.md) thêm phát biểu vấn đề, hai dịch vụ trực tiếp và một phương án gián tiếp. Cần phỏng vấn tối thiểu ba người và tổng hợp bằng chứng. |
| P2 mục 1–3 và *HCI 07* slide 80, 86, 93 | [P2](P2-HANH-TRINH.md) có hai hành trình theo hai giả thuyết. Đề yêu cầu ít nhất hai persona từ dữ liệu thật và một journey map. Cần kiểm chứng chân dung và minh họa sáu cảnh khi dàn trang. |
| P3 mục 1–3, *HCI 08* slide 24, 98 và *P4 User Flow IA* slide 20, 43–49 | [P3–P4](P3-P4-MVP-LUONG.md) có 7 story, bản đồ ba cấp, HTA, luồng, sitemap, danh mục frame và quy tắc điều hướng. Logic K1 của HTML đạt khi chạy mô phỏng trong Node.js. Cần đối chiếu S03-C và nhánh sửa thông tin sau khi ghim trên Figma. |
| P6 mục 1–5 và *P6 Evaluation UX UI* slide 30–33, 39 | [P6](P6-DANH-GIA.md) tách K1 khỏi T1, sửa tiêu chí T3 và cách chuyển T4. Chưa có dữ liệu người dùng. Chốt bản thử, tổ chức ít nhất hai phiên với hai người khác nhau rồi tổng hợp. |

**Nhật ký AI.** Theo yêu cầu “double check về tính đúng đắn qua các file bài giảng, hướng dẫn thực hành”, Codex đối chiếu đề Word, PDF học phần, nội dung commit, đặc tả use case, mã HTML, danh sách frame và ba nguồn công khai P1. Đã sửa cách gán bước duyệt giá và cách đo R2 vì T1 kết thúc trước khi quay về biểu mẫu. Đã chạy K1 với DOM mô phỏng. Trên Chrome chỉ xem quyền, chưa thay đổi Figma.

## Bàn giao sau khi rà bản B ở e82b176

**B có thể ghép ngay** [nội dung slide 4, 5, 10 và lời demo](NOI-DUNG-SLIDE.md). Đã kiểm tra trực tiếp ở chế độ khách. File Figma và prototype S01 đều mở được. Đường mất GPS, xem Minh Long, gửi qua An Phát, quay lại trước khi duyệt, chờ xuất phát và mở lại #19 chạy được.

**B ưu tiên sửa trước khi thử người dùng.** Xem [H1–H4 và kịch bản P6](P6-DANH-GIA.md). Bật Clip content ở Map/LocationPicker, kiểm tra lại S01/S01-T, S02-G/V và S04-W/T. Ẩn chấm vị trí trên S02-E khi chưa có ghim. Bổ sung wireframe online, link chạy trên slide, lưu phiên bản và cập nhật [tiến độ B](../B/TIEN-DO.md). Nếu cần thử trước khi sửa, thống nhất dùng một bản HTML cho cả hai người.

| Phần | Đã có | Còn mở |
|---|---|---|
| P1 | [Nguồn và 3 tình huống mô phỏng](P1-NGUON.md) | Thiếu dữ liệu 3 phỏng vấn thực theo đề. |
| P2 | [Hai proto-persona, hai hành trình và storyboard](P2-HANH-TRINH.md) | Kiểm chứng giả thuyết khi có dữ liệu. |
| P3–P4 | [7 story, ưu tiên, sơ đồ và kiến trúc thông tin](P3-P4-MVP-LUONG.md) | Đồng bộ khi B đổi luồng hoặc tình trạng demo. |
| P5 | [Thiết kế và hình B](../B/THIET-KE.md) | Tách hình Figma và HTML theo nguồn khi ghép Word. |
| P6 | [Rà nội bộ, 4 nhiệm vụ, phiếu trống](P6-DANH-GIA.md) | Thử thật với ít nhất 2 người, tổng hợp phát hiện và cải tiến. |
| Bài nộp | Nội dung slide đã giao B. Các phần viết đã có trên Git. | A ghép Word, B hoàn thiện PowerPoint. |

**Ghi nhận sử dụng AI.** A dùng Codex để rà 5 commit của B, đọc nội dung 10 slide, đối chiếu phạm vi v1, tài liệu môn học và nguồn P1, thao tác Figma ở chế độ khách và soạn các phần trên. Yêu cầu đầu vào của lượt này là kiểm tra commit mới của B và bắt đầu phần việc A. Việc chỉ gửi được đơn qua An Phát dẫn đến tách phần so sánh khỏi tiêu chí gửi thành công. Các lượt tự rà là quan sát nội bộ.
