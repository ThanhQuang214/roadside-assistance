# Tiến độ dự án sau Tuần 3 – ngữ cảnh báo cáo tiến độ lần 1

**Đề tài:** Hệ thống hỗ trợ sự cố xe trên đường · **Môn học:** Thiết kế và Xây dựng Phần mềm (IT4490) · **Nhóm:** 4 thành viên M1–M4.

**Mốc đối chiếu:** nhánh `main`, commit `e878eeb` (mã nguồn giống `f0aeb65`), chứa `7522811` (Tuần 3), `6de5316` (dữ liệu demo) và `f1df317` (địa chỉ, quy tắc đánh giá). Tuần 4 (B1–B6) làm trên nhánh `Tuan-4` tách từ mốc này và đã merge vào `main` ở B7 (15/12/2026). Đây là ảnh chụp tại thời điểm rà soát; kiểm tra lại Git và chạy kiểm thử trước khi báo cáo. Tài liệu này phục vụ chuẩn bị báo cáo lần đầu cho giảng viên, không phải bằng chứng rằng mọi tính năng đã được nghiệm thu thực tế.

Theo [kế hoạch](../kehoach.md), báo cáo lần 1 ban đầu dự kiến sau giai đoạn thiết kế khung và trước khi code. Hiện mã nguồn đã tiến tới Tuần 3, vì vậy cần nói rõ đây là **báo cáo lần đầu được chuẩn bị tại mốc sau Tuần 3**, không diễn đạt như báo cáo đúng thời điểm kết thúc giai đoạn 0.

## 1. Tiến độ theo kế hoạch

| Giai đoạn / phụ trách | Sản phẩm đã có trong mã nguồn và thiết kế | Cần hoàn thiện |
|---|---|---|
| Tuần 1 | Kiến trúc, hợp đồng, State/Strategy; đăng ký, đăng nhập, phân quyền; quản lý công ty, dịch vụ, phương tiện, duyệt đối tác; UI kit và bản đồ. | Rà lại sơ đồ và ảnh giao diện với bản chạy thực tế. |
| Tuần 2 | Ghép nối công ty, ETA qua OSRM và dự phòng; tạo/theo dõi/hủy đơn; công ty tiếp nhận, điều phối, hoàn tất, ghi thanh toán. | Xác nhận lại toàn bộ kịch bản E2E trên bản chạy. |
| Tuần 3 – M1 | AISubsystem tách qua interface, dịch vụ Python TF-IDF + Logistic Regression, dữ liệu 420 câu bán tổng hợp; phân loại loại sự cố, mức khẩn cấp và gợi ý dịch vụ. Có báo cáo thử nghiệm LR/SVM. | Làm rõ kết quả đánh giá và tập kiểm thử cuối độc lập; kiểm tra AI thật với dữ liệu mới và nhánh dịch vụ lỗi. |
| Tuần 3 – M2 | Đánh giá 1–5 sao, nhận xét sau đơn hoàn tất; điểm trung bình tính lại theo đánh giá hiển thị. Đơn vẫn được đánh dấu đã đánh giá sau khi Admin xóa nội dung. | Kiểm thử người dùng–công ty–admin xuyên suốt; cập nhật tài liệu thiết kế cho quy tắc xóa. |
| Tuần 3 – M3 | Dashboard thống kê trạng thái, tỷ lệ hoàn thành, tần suất dịch vụ; ẩn/hiện/xóa đánh giá và tính lại điểm. | Làm rõ định nghĩa “tỷ lệ phản hồi” trong đề bài trước khi bổ sung; kiểm thử nghiệp vụ và cập nhật thiết kế. |
| Tuần 3 – M4 | Chat theo đơn với polling, lịch sử tin; cẩm nang theo sự cố; sơ đồ và đặc tả giao diện tuần 3. | Sửa khả năng tin hiển thị sai thứ tự khi phản hồi chồng nhau; cập nhật sơ đồ chuyển màn hình và ảnh thực tế. |

**Bổ sung đã có:** `npm run seed:demo` tạo dữ liệu cho ba vai trò và các trạng thái đơn; khi chọn tọa độ ở màn tạo đơn, hệ thống tra địa chỉ gần đúng và cho phép sửa hoặc nhập tay. Cần Internet cho dịch vụ tra địa chỉ; xem [README](../README.md) về cấu hình và giới hạn sử dụng.

## 2. Bài toán, phạm vi và luồng minh họa

- **Tác nhân:** người gặp sự cố, công ty cứu hộ, quản trị viên; hai hệ thống ngoài theo mô hình thiết kế là dịch vụ AI và hệ thống bản đồ/GPS. Tra địa chỉ hiện còn dùng Nominatim/OpenStreetMap; cần thể hiện rõ trong sơ đồ nếu trình bày chi tiết tích hợp.
- **Luồng chính:** người dùng chọn vị trí và mô tả → AI gợi ý loại sự cố, mức khẩn cấp, dịch vụ → hệ thống tìm công ty phù hợp → gửi đơn → công ty tiếp nhận, phản hồi ETA, xử lý và hoàn tất → khách đánh giá; hai bên có thể chat trong lúc đơn còn hoạt động.
- **Admin:** duyệt công ty, xem thống kê, ẩn/hiện/xóa đánh giá. Cẩm nang là nội dung tĩnh hướng dẫn tự xử lý, không phải trợ lý AI hội thoại.
- **Ngoại lệ:** không có AI thì tự chọn dịch vụ; OSRM lỗi thì ETA dùng ước tính dự phòng; tra địa chỉ thất bại thì nhập tay. Trạng thái đơn và chat dùng polling, không phải cập nhật tức thời qua WebSocket.

## 3. Kiến trúc và quyết định thiết kế

| Thành phần | Triển khai |
|---|---|
| Giao diện | React 19, Vite, TypeScript, React Router, Tailwind CSS; Leaflet/OpenStreetMap. |
| Backend và dữ liệu | Node.js ≥ 22.18, Express 5, SQLite `node:sqlite`; JWT, bcrypt, upload bằng multer. Schema hiện có 12 bảng, bao gồm bảng chỉ lưu mã đơn có đánh giá đã xóa. |
| AI | Python `http.server`, scikit-learn; mô hình loại sự cố và mức khẩn cấp độc lập, không phải FastAPI hay LLM. |
| Thiết kế | Phân tích BCE; module theo lát cắt nghiệp vụ; hợp đồng trong `docs/contracts/`. `RescueRequestContext` dùng State cho vòng đời; Strategy cho xếp hạng/ETA; `IMapsSubsystem` và `IAiSubsystem` tách tích hợp ngoài. |
| Đồng thời và toàn vẹn | Cập nhật trạng thái có điều kiện để xử lý xung đột; server kiểm tra quyền và tính lại giá/khoảng cách; cập nhật đánh giá và điểm trong transaction. |
| Đồng bộ | Trạng thái đơn polling 5 giây; chat 3 giây khi đơn hoạt động. |

## 4. AI: dữ liệu, đầu vào, đầu ra và giới hạn

Ví dụ đầu vào: “Xe máy bị thủng lốp sau, không thể đi tiếp”. Đầu ra gồm nhãn sự cố, mức khẩn cấp, độ tin cậy của **nhãn sự cố**; backend ánh xạ nhãn sang loại dịch vụ gợi ý. Người dùng có thể chọn dịch vụ khác. AI hiện xử lý văn bản, chưa xử lý ảnh hoặc hội thoại.

Theo [metrics.md](../ai-service/metrics.md), phép đánh giá Logistic Regression huấn luyện trên 420 câu bán tổng hợp và thử 98 câu viết tay cho accuracy 0,898 ở cả loại sự cố và mức khẩn cấp; macro-F1 lần lượt 0,895 và 0,875. **Không trình bày đây là độ chính xác thực tế đã được xác nhận:** tập viết tay đã được dùng trong quá trình điều chỉnh dữ liệu, và `serve.py` huấn luyện mô hình phục vụ trên cả hai tập. Cần tập kiểm thử cuối mới, độc lập và đánh giá lại cấu hình phục vụ.

## 5. Bằng chứng kiểm thử và các điểm chưa xác nhận

- Chạy lại toàn bộ trên commit `e878eeb` (15/12/2026): `npm run typecheck` đạt; `npm test` đạt 37/37; `npm run test:ui` đạt 20/20 (4 file); `npm run build` đạt; `python ai-service/test_serve.py` đạt 3/3. Test tra địa chỉ và `/ai/classify` phía Node dùng dịch vụ giả lập.
- Chốt Tuần 4 (B7, commit `1476cf2`, 15/12/2026): `npm run typecheck` đạt; `npm test` 38/38; `npm run test:ui` 20/20; `npm run build` đạt; test AI 3/3 (chạy bằng `ai-service/.venv`, Python hệ thống không có scikit-learn).
- Kiểm thử hệ thống (B4, 15/12/2026): `npm run test:system` trên bản chạy thật (API + S1 thật + OSRM công khai, CSDL mới có dữ liệu demo) đạt 32/32; thêm TC33 thủ công – tắt S1 → `503 AI_UNAVAILABLE`. Bảng 33 ca ở báo cáo mục 4.3.
- Giao diện đã chạy trên trình duyệt thật khi chụp màn hình (B5) và khi thử khóa/mở tài khoản (B6). Chưa xác nhận: tra địa chỉ với Nominatim thật – không ghi là đã pass trong slide khi chưa có kết quả mới.
- README ghi tài khoản demo `demo.*@roadside.test` / `Demo12345!`, nhưng `scripts/seed-demo.ts` tạo `*@roadside.test` / `123123123` – cần thống nhất.
- Còn lỗi đã nhận diện: AI lỗi có thể giữ dịch vụ lựa chọn từ lượt phân tích trước; phản hồi chat chồng nhau có thể làm tin hiển thị sai thứ tự. Các đánh giá đã xóa trước khi có cơ chế lưu dấu không thể khôi phục lịch sử chỉ từ dữ liệu hiện tại.

## 6. Tuần 4: tình trạng báo cáo và khoảng trống so với đề bài

File báo cáo `.docx` (thư mục gốc BTL; bản sao trước Tuần 4 ở `backup/`) đã được đồng bộ với mã nguồn trong Tuần 4 (B2–B5, 15/12/2026), hiện 70 trang:

| Chương | Đã có | Còn thiếu |
|---|---|---|
| 1. Khảo sát, Use Case | Đủ; B2 bổ sung đặc tả UC06, UC07, UC11, UC12 | Đặc tả UC01, UC02, UC04 (ngoài 6 UC cốt lõi, chưa bắt buộc) |
| 2. Phân tích | B2: BCE + sequence UC03, UC05–UC12; Analysis Class Diagram (2.2). Nguồn sơ đồ: `docs/report/diagrams/` | — |
| 3. Thiết kế | 3.2 quy chuẩn UI, sơ đồ chuyển màn hình, wireframe S01–S04; B3: 3.1 kiến trúc + sơ đồ gói, 3.3 Maps/AI Subsystem, 3.4 ánh xạ lớp, ERD, State, Strategy, Overall Design Class Diagram. B5: sơ đồ chuyển màn hình vẽ lại theo route thật (3.2.2), 3.2.4 ảnh chụp thật 14 màn hình (B6 thêm AD-04) (`docs/report/screenshots/`) + bảng đặc tả control/sự kiện | — |
| 4. Xây dựng, AI, kiểm thử | B3: 4.1 công nghệ; 4.2 dữ liệu, mô hình, kết quả AI (bảng chỉ số, ma trận nhầm lẫn). B4: 4.3 chiến lược 4 mức, 33 ca kiểm thử hệ thống, bảng chuyển trạng thái, test tự động theo tệp. B5: 4.4 đối chiếu đề bài, hạn chế, hướng phát triển | — |

B6 (15/12/2026): Admin khóa/mở tài khoản – cột `users.is_locked` (db.ts tự thêm cho CSDL cũ), `GET/PATCH /admin/users`, chặn đăng nhập (403) và token đang dùng (401 `ACCOUNT_LOCKED`), màn hình AD-04 `/admin/users`; `npm test` 38/38.

Khoảng trống còn lại so với [đề bài](topic.pdf): chưa có đổi/khôi phục mật khẩu; quản lý tài khoản chưa có đặc tả Use Case riêng trong chương 1–2 báo cáo; "tư vấn từ cộng đồng" mới là cẩm nang tĩnh; thống kê chưa có "tỷ lệ phản hồi"; chưa làm phần bonus (trợ lý LLM, ước lượng chi phí, phân loại qua ảnh).

## 7. Nguồn cho người chuẩn bị slide

- Đề tài: [topic.pdf](topic.pdf); phân công và mốc: [kehoach.md](../kehoach.md); hướng trình bày: [kế hoạch slide](review-slide-bao-cao-lan-1.md).
- Kiến trúc, State/Strategy: [M1 Tuần 1](design/M1-tuan1-kien-truc.md); Maps/ghép nối: [M1 Tuần 2](design/M1-tuan2-ghep-noi-maps.md); AI: [M1 Tuần 3](design/M1-tuan3-ai-phan-loai.md).
- Yêu cầu/công ty/điều phối: [M2 Tuần 2](design/M2-tuan2-yeu-cau-cuu-ho.md), [M3 Tuần 2](design/M3-tuan2-dieu-phoi.md); đánh giá: [M2 Tuần 3](design/M2-tuan3-danh-gia.md).
- Thống kê/kiểm duyệt: [M3 Tuần 3](design/M3-tuan3-thong-ke-kiem-duyet.md); chat/cẩm nang và chuyển màn hình: [M4 Tuần 3](design/M4-tuan3-chat-cam-nang.md).
- Hợp đồng: [schema.sql](contracts/schema.sql), [api-contract.md](contracts/api-contract.md), [design-tokens.css](contracts/design-tokens.css). Các sơ đồ tuần 3 cần đối chiếu lại với thay đổi sau commit `7522811` trước khi đưa vào báo cáo.
