# B · ResQRoad | UI/UX v1

[File Figma Design riêng](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV) · [Phạm vi](../PHAM-VI.md)

## 30/12/2026 · Tách trang Figma

Codex nhận yêu cầu “t cần chia làm nhiều tab chứ để chung rối quá” cùng ảnh canvas và danh sách frame v1. Đã cập nhật [plugin cục bộ](figma/manifest.json) để giữ nguyên trang Hi-fi & Prototype, tạo trang Wireframe và chuyển nguyên khung UI Kit sang trang riêng. Chạy theo [hướng dẫn](THIET-KE.md#chạy-thử-và-giới-hạn). Kiểm tra mô phỏng hai lần cho 17 wireframe, không sinh trùng. Figma MCP vẫn hết lượt, chưa áp dụng trên file thật. Sau khi chạy cần kiểm tra lại đường bấm và bố cục.

## 30/12/2026 · 20:22 · v1
[PowerPoint nháp 10 slide](ResQRoad-v1.pptx) đã mở và kiểm tra trong PowerPoint. Codex dùng P1-NGUON, NOI-DUNG-SLIDE và ảnh B theo yêu cầu “Tạo sẵn khung slide trong khi chờ nội dung A”. Đã tách tình huống giả định ở slide 4 và kế hoạch P6 ở slide 10. Khi A có persona, hành trình, story map và quan sát thật, bổ sung vào slide 4–5 và 10. Bản demo ngoại tuyến trước P6 ở commit fe7a664. Vẫn cần kiểm tra quyền Figma của A, giới hạn nét bản đồ và đưa wireframe vào file online.

## 30/12/2026 · 20:20 · v1
Đã có [demo ngoại tuyến](demo.html), [14 wireframe](wireframe/), [14 ảnh](anh/) và [phần viết P4–P5, nhật ký AI](THIET-KE.md). Tải demo.html rồi mở bằng trình duyệt. Đã thử bằng Edge qua Playwright từ S01, mất GPS, sửa và giữ mốc địa chỉ, quay lại khi duyệt, chờ xuất phát và mở lại đơn. Dùng commit này làm mốc ngoại tuyến trước P6. Chưa có kết quả người dùng. [Plugin cục bộ](figma/) đã kiểm cú pháp, chưa chạy trên file Figma. Còn ghép slide nháp.

## 30/12/2026 · 20:15 · v1
Figma Starter đã hết lượt MCP khi chuẩn bị ghi wireframe. Kiểm tra ảnh thấy nét bản đồ tràn qua chữ S01, S02-G/V và nhãn S04-W/T. Trong UI kit, bật **Clip content** cho [Map/LocationPicker](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=2-128). Chưa dùng bản online cho P6 trước khi sửa. Ảnh Q/D/A và S02, S03 có thể dùng cho báo cáo. B đang làm bản ngoại tuyến và wireframe.

## 30/12/2026 · 20:13 · v1
[Chạy từ S01](https://www.figma.com/proto/qpgIuNJpbUiclOk7iQfGLV/ResQRoad?page-id=0%3A1&node-id=3-4&starting-point-node-id=3%3A4&scaling=scale-down) · [Thử mất GPS](https://www.figma.com/proto/qpgIuNJpbUiclOk7iQfGLV/ResQRoad?page-id=0%3A1&node-id=3-209&starting-point-node-id=3%3A209&scaling=scale-down) · [UI kit](https://www.figma.com/design/qpgIuNJpbUiclOk7iQfGLV?node-id=2-80)

Đã tạo 10 component, 17 frame hi-fi và đọc lại 44 liên kết trong Figma. Chưa thử trực tiếp bằng tài khoản A. Chọn An Phát để demo đơn #19. Đang gửi tự chuyển sau 1,2 giây, chờ báo giá 5 giây, đã tiếp nhận 6 giây. Từ S02 chọn “Mất GPS”, đặt ghim và xác nhận. S04-D có thể quay lại. B đang kiểm tra ảnh, làm wireframe và tài liệu. Các trường dùng dữ liệu mẫu, chưa có kết quả P6.

## 30/12/2026 · 20:08
Đã tạo file trong Drafts. Chưa xác minh quyền xem của A. Đang dựng bộ thành phần, wireframe và hi-fi S01–S04-T, gồm nhánh GPS và quay lại khi duyệt. Chưa có bản chạy P6. Sẽ ghép slide theo bản nháp của A.

Đầu vào cho Codex và Figma MCP gồm README, PHAM-VI v1, tiến độ A/B và UI kit M4. Yêu cầu gốc của nhóm nằm ở mục “Prompt B” trong README. Giữ nguyên mã nguồn và file IT4490.
