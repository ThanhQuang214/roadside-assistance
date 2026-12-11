# Hệ thống hỗ trợ sự cố xe trên đường (Roadside Assistance)

BTL IT4490 – Thiết kế và Xây dựng Phần mềm.

**Tài liệu dự án:**
- [kehoach.md](kehoach.md) – kế hoạch triển khai, phân công M1–M4 theo tuần
- [docs/design/M1-tuan1-kien-truc.md](docs/design/M1-tuan1-kien-truc.md) – Tech Stack, kiến trúc, class diagram State/Strategy, gói Entity
- [docs/design/M2-tuan1-xac-thuc.md](docs/design/M2-tuan1-xac-thuc.md) – Đăng ký/Đăng nhập/phân quyền: sequence, UI spec, design class, cách dùng middleware
- [docs/design/M3-tuan1-cong-ty-admin.md](docs/design/M3-tuan1-cong-ty-admin.md) – Quản lý dịch vụ/phương tiện (UC08), Admin thẩm định (UC10): sequence, UI spec, design class
- [docs/design/M4-tuan1-ui-kit.md](docs/design/M4-tuan1-ui-kit.md) – UI Kit dùng chung + component bản đồ; xem trực tiếp tại `/ui-kit`
- Tuần 2 – luồng End-to-End yêu cầu → điều phối cứu hộ:
  - [M1-tuan2-ghep-noi-maps.md](docs/design/M1-tuan2-ghep-noi-maps.md) – MapsSubsystem (OSRM), công thức ETA, API ghép nối
  - [M2-tuan2-yeu-cau-cuu-ho.md](docs/design/M2-tuan2-yeu-cau-cuu-ho.md) – UC03/UC04/UC05: sequence, design class, UI spec S01–S04
  - [M3-tuan2-dieu-phoi.md](docs/design/M3-tuan2-dieu-phoi.md) – UC09: sequence, design class, UI spec C-02
  - [M4-tuan2-ghep-noi-ui.md](docs/design/M4-tuan2-ghep-noi-ui.md) – sơ đồ chuyển màn hình cập nhật, xử lý lỗi & validation
- Tuần 3 – AI phân loại, đánh giá, thống kê & kiểm duyệt, chat:
  - [M1-tuan3-ai-phan-loai.md](docs/design/M1-tuan3-ai-phan-loai.md) – AISubsystem, tập dữ liệu, TF-IDF + LR/SVM, kết quả Accuracy/F1 ([metrics.md](ai-service/metrics.md))
  - [M2-tuan3-danh-gia.md](docs/design/M2-tuan3-danh-gia.md) – UC06 đánh giá sao + nhận xét, cập nhật điểm trung bình
  - [M3-tuan3-thong-ke-kiem-duyet.md](docs/design/M3-tuan3-thong-ke-kiem-duyet.md) – UC12 thống kê vận hành (AD-02), UC11 kiểm duyệt đánh giá (AD-03)
  - [M4-tuan3-chat-cam-nang.md](docs/design/M4-tuan3-chat-cam-nang.md) – UC07 chat theo mã đơn, cẩm nang S05, sơ đồ chuyển màn hình bổ sung

**Hợp đồng giao tiếp** (Single Source of Truth – không tự sửa, báo M1):
- [docs/contracts/schema.sql](docs/contracts/schema.sql) – cấu trúc SQLite và danh mục hiện hành. [Các migration](db/migrations/) là nguồn SQL backend chạy theo thứ tự
- [docs/contracts/api-contract.md](docs/contracts/api-contract.md) – endpoint, định dạng lỗi, validation, vòng đời đơn
- [docs/contracts/design-tokens.css](docs/contracts/design-tokens.css) – màu, chữ, kích thước UI (Tailwind `@theme`)

## Chạy dự án
Cần Node.js ≥ 22.18 (không cần cài DB – SQLite có sẵn trong Node, file `data/app.db` tự tạo).

**Lần đầu** dùng SQLite trống. Chạy `npm run seed:demo` nếu cần tài khoản và đơn mẫu. **Những lần sau** giữ nguyên database và khởi động lại backend sau khi pull. Backend tự áp dụng các [migration còn thiếu](docs/design/sqlite-migrations.md) trước khi nhận yêu cầu. Không cần chạy lại seed. Mốc V1 tương ứng với nghiệp vụ chờ thanh toán của API 2.2.

```bash
npm install
npm run dev        # API http://localhost:3000  +  UI http://localhost:5173
npm test           # unit test (node --test)
npm run test:system   # 38 ca có ghi dữ liệu, chỉ chạy với DB demo riêng (xem đầu scripts/system-test.ts)
npm run typecheck
npm run create-admin -- admin@example.com matkhau123   # tạo tài khoản ADMIN
```

### Dữ liệu demo để kiểm thử

Chạy `npm run seed:demo` để thêm dữ liệu vào `data/app.db` (hoặc cơ sở dữ liệu chỉ định bởi `DB_PATH`). Script chỉ thêm dữ liệu, không xóa hay sửa tài khoản và đơn đã có. Nếu bất kỳ email demo nào đã tồn tại, script dừng và không thêm gì; để có bộ mẫu mới, dùng một `DB_PATH` khác. Chỉ dùng bộ này trên môi trường phát triển vì các tài khoản có mật khẩu công khai **`123123123`**.

| Tài khoản | Vai trò / mục đích |
|---|---|
| `user@roadside.test` | Người dùng có đơn chờ thanh toán, chưa báo trả |
| `customer@roadside.test` | Người dùng thứ hai có đơn đã báo trả, chờ công ty xác nhận |
| `company1@roadside.test` | Công ty đã duyệt, có đơn mẫu để điều phối và chat |
| `company2@roadside.test` | Công ty đã duyệt thứ hai để so sánh gợi ý |
| `pending@roadside.test` | Công ty chờ duyệt |
| `rejected@roadside.test` | Công ty bị từ chối |
| `admin@roadside.test` | Quản trị: thẩm định, thống kê, kiểm duyệt |

Hai công ty đã duyệt có đủ sáu loại dịch vụ gần Hồ Hoàn Kiếm, Hà Nội (21.0285, 105.8542), bán kính 30 km. Chọn vị trí gần đó khi tạo đơn mới; tài khoản user đã có của bạn cũng tìm được các công ty này. Bộ mẫu có đơn ở cả bảy trạng thái, đánh giá hiển thị/đã ẩn, tin nhắn và thanh toán mẫu. Giấy phép là ảnh minh họa, không phải tài liệu thật.

Để thử toàn bộ luồng, đăng nhập user và tạo đơn chọn công ty demo thứ nhất. Công ty báo giá kèm ETA, khách duyệt rồi công ty bắt đầu. “Đã xử lý xong” đưa đơn sang Chờ thanh toán. Khách có thể báo “Đã trả tiền”. Chỉ khi công ty xác nhận “Đã nhận đủ tiền” thì đơn hoàn tất và khách có thể đánh giá nếu muốn. Dùng hai trình duyệt hoặc cửa sổ riêng để giữ hai phiên. Dịch vụ AI khởi động riêng như hướng dẫn bên dưới.

**Dịch vụ AI phân loại sự cố (S1, tùy chọn – không chạy thì UI tự chuyển sang chọn dịch vụ thủ công).** Cần Python ≥ 3.10:

```bash
python -m venv ai-service/.venv
ai-service/.venv/Scripts/activate        # Windows (macOS/Linux: source ai-service/.venv/bin/activate)
pip install -r ai-service/requirements.txt
python ai-service/serve.py               # http://localhost:8001/classify (huấn luyện lúc khởi động, ~2 giây)
python ai-service/train.py               # in & ghi ai-service/metrics.md (Accuracy / F1 LR vs SVM)
python ai-service/test_serve.py          # test dịch vụ AI
```

Khoảng cách/ETA lấy từ OSRM công khai (cần Internet; lỗi/quá 3 giây tự chuyển sang ước tính đường chim bay). Biến môi trường tùy chọn: `MAPS_PROVIDER=offline` (không gọi OSRM), `OSRM_URL` (máy chủ OSRM tự host), `AI_URL` (dịch vụ AI, mặc định `http://localhost:8001`), `AI_PORT` (cổng dịch vụ AI), `DB_PATH`, `PORT`, `JWT_SECRET`.

Khi chọn vị trí tạo đơn, hệ thống tra địa chỉ gần đúng bằng Nominatim/OpenStreetMap; người dùng có thể sửa hoặc nhập tay khi không tra được. `GEOCODING_URL` cho phép đổi máy chủ Nominatim. Dịch vụ công khai chỉ phù hợp sử dụng hạn chế: xem [chính sách Nominatim](https://operations.osmfoundation.org/policies/nominatim/), tối đa 1 yêu cầu/giây trên toàn ứng dụng, nhận diện ứng dụng và ghi nguồn OpenStreetMap. Giới hạn và cache hiện tại chỉ áp dụng trong một tiến trình backend; nếu chạy nhiều tiến trình/máy chủ cần cơ chế chung hoặc nhà cung cấp khác. Tọa độ được gửi đến dịch vụ tra cứu bên ngoài.

**Màn hình:** Người gặp sự cố `/` (S01) → `/requests/new` (S02–S03) → `/requests/:id` (S04: theo dõi, chat, đánh giá) · `/guide` (S05 cẩm nang, không cần đăng nhập) · Công ty `/company` (C-01), `/company/dispatch` (C-02: điều phối + chat) · Admin `/admin` (AD-01 thẩm định), `/admin/stats` (AD-02 thống kê), `/admin/reviews` (AD-03 kiểm duyệt đánh giá), `/admin/users` (AD-04 khóa/mở tài khoản).

## Cấu trúc & người phụ trách
| Thư mục | Nội dung | Phụ trách |
|---|---|---|
| [`docs/contracts/`](docs/contracts/) | 3 file hợp đồng ở trên | M1 |
| [`src/shared/state/`](src/shared/state/) | State Pattern vòng đời đơn cứu hộ: [rescue-request-state.ts](src/shared/state/rescue-request-state.ts), [rescue-request-store.ts](src/shared/state/rescue-request-store.ts) | M1 |
| [`src/shared/strategy/`](src/shared/strategy/) | Strategy Pattern ghép nối & ETA: [matching-strategy.ts](src/shared/strategy/matching-strategy.ts), [eta-estimator.ts](src/shared/strategy/eta-estimator.ts) | M1 |
| [`src/shared/db.ts`](src/shared/db.ts), [`http.ts`](src/shared/http.ts) | Kết nối DB (`getDb()`), `HttpError` + định dạng lỗi chung | M1 |
| [`src/shared/ui/`](src/shared/ui/) | UI Kit: [form.tsx](src/shared/ui/form.tsx) (Button, Field…), [feedback.tsx](src/shared/ui/feedback.tsx) (Alert, chip, toast), [modal.tsx](src/shared/ui/modal.tsx) (ConfirmDialog), [map.tsx](src/shared/ui/map.tsx) (LocationPicker, MarkersMap), [use-polling.ts](src/shared/ui/use-polling.ts), [format.ts](src/shared/ui/format.ts) – danh mục tại `/ui-kit` | M4 |
| [`src/auth/`](src/auth/) | Đăng ký, đăng nhập, phân quyền: [auth-middleware.ts](src/auth/auth-middleware.ts) (`requireRole`, `requireApprovedCompany`), [session.tsx](src/auth/session.tsx) (`apiFetch`, `RequireRole`) | M2 |
| [`src/rescue-request/`](src/rescue-request/) | Tạo/theo dõi/hủy đơn: [rescue-request.api.ts](src/rescue-request/rescue-request.api.ts), S01–S04 (M2) · Tiếp nhận/điều phối: [rescue-dispatch.api.ts](src/rescue-request/rescue-dispatch.api.ts), [DispatchPage.tsx](src/rescue-request/DispatchPage.tsx) (M3) · Dùng chung: [rescue-store.ts](src/rescue-request/rescue-store.ts) (`transition()`), [rescue-validation.ts](src/rescue-request/rescue-validation.ts) | M2, M3 |
| [`src/company-management/`](src/company-management/) | Hồ sơ, dịch vụ, phương tiện ([company.api.ts](src/company-management/company.api.ts), trang `/company`), Admin duyệt / thống kê / kiểm duyệt đánh giá / khóa tài khoản ([admin.api.ts](src/company-management/admin.api.ts), trang `/admin`, `/admin/stats`, `/admin/reviews`, `/admin/users`) | M3 |
| [`src/matching-ai/`](src/matching-ai/) | MapsSubsystem: [maps-subsystem.ts](src/matching-ai/maps-subsystem.ts) (`getEtaEstimator()`), AISubsystem: [ai-subsystem.ts](src/matching-ai/ai-subsystem.ts) (`getAiSubsystem()`), API ghép nối + `/ai/classify`: [matching.api.ts](src/matching-ai/matching.api.ts), nhãn sự cố: [incident-types.ts](src/matching-ai/incident-types.ts) | M1 |
| [`ai-service/`](ai-service/) | Dịch vụ AI S1 (Python): [classifier.py](ai-service/classifier.py) (TF-IDF + Logistic Regression), [serve.py](ai-service/serve.py), [train.py](ai-service/train.py), dữ liệu [data/](ai-service/data/) | M1 |
| [`src/feedback-chat/`](src/feedback-chat/) | Đánh giá: [review.api.ts](src/feedback-chat/review.api.ts) (`refreshCompanyRating()`), [reviews.tsx](src/feedback-chat/reviews.tsx) (M2) · Chat: [chat.api.ts](src/feedback-chat/chat.api.ts), [ChatPanel.tsx](src/feedback-chat/ChatPanel.tsx), cẩm nang [GuidePage.tsx](src/feedback-chat/GuidePage.tsx) (M4) | M2, M4 |

Mỗi module: API trong `*.api.ts` (Express Router, mount 1 dòng ở [src/server.ts](src/server.ts)), trang trong `*.tsx` (thêm 1 `<Route>` ở [src/main.tsx](src/main.tsx)). Import file TypeScript **kèm đuôi `.ts`/`.tsx`**.

## Quy tắc Git
- `main` ổn định ← `dev` tích hợp ← `feature/<module>-<tên-tính-năng>`; merge vào `dev` qua Pull Request.
- Thay đổi trạng thái đơn **chỉ** qua `RescueRequestContext` + `saveRescueRequest` (xem [api-contract §2](docs/contracts/api-contract.md#2-vòng-đời-đơn-cứu-hộ-state-pattern--srcsharedstate)).
