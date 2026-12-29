# Quản lý phiên bản SQLite khi khởi động backend

## Phạm vi

Dự án dùng một database SQLite cho các phân hệ. Từ API 2.2, nhóm bắt đầu với [V1](../../db/migrations/V1__initial_schema.sql) đã bao gồm bước chờ thanh toán. Số migration độc lập với phiên bản API. [V2](../../db/migrations/V2__rescue_eta_progress.sql) bổ sung `eta_updated_at` và `eta_progress` trên `rescue_requests`. Đơn cũ giữ nguyên ETA, dùng thời điểm xuất phát với tiến độ ban đầu bằng 0 vì chưa có mốc chỉnh ETA trên đường. Không có migration ngược về các phiên bản nghiệp vụ trước mốc này.

Cách tổ chức lấy ý tưởng từ Flyway. Các tệp SQL có số thứ tự và lịch sử riêng trong từng database. Một bộ chạy dùng `node:sqlite` đáp ứng nhu cầu hiện tại với một tệp dữ liệu và một thứ tự triển khai chung. Dự án không cần JVM hay dịch vụ quản lý migration riêng.

## Dùng trong nhóm

| Tình huống | Cách chạy | Kết quả |
|---|---|---|
| Máy mới, chưa có SQLite | `npm install` rồi `npm run dev` | Tạo `data/app.db`, chạy từ V1 đến bản mới nhất, có danh mục xe và dịch vụ |
| Muốn dùng bộ demo lần đầu | `npm run seed:demo` rồi `npm run dev` | Seed dùng cùng bộ mở database, thêm tài khoản và đơn mẫu một lần |
| Đã có V1 hoặc mới hơn | Dừng backend, pull code rồi chạy lại `npm run dev` | Nâng cấp tại chỗ, giữ đường dẫn và dữ liệu. Không chạy lại seed |
| Dùng tệp riêng | Giữ nguyên `DB_PATH` của ứng dụng cho mọi lệnh | Mỗi tệp có lịch sử riêng |
| Đã tạo đúng cấu trúc V1 trước khi có bộ chạy | Khởi động bình thường | Đối chiếu cấu trúc V1, thực thi các lệnh khởi tạo an toàn và ghi lịch sử |
| Database không có lịch sử và khác V1 | Kiểm tra lại đường dẫn và phiên bản | Dừng, không tự xóa hay chuyển đổi dữ liệu cũ |

## Trách nhiệm và trình tự

[server.ts](../../src/server.ts) gọi `getDb()` trước `listen()`. [db.ts](../../src/shared/db.ts) mở kết nối và chỉ giữ kết nối dùng chung nếu [migrate()](../../src/shared/migrations.ts) thành công. Seed và kiểm thử dùng cùng cơ chế. [schema.sql](../contracts/schema.sql) mô tả cấu trúc nghiệp vụ đích để đối chiếu. Backend chạy các tệp trong [db/migrations](../../db/migrations/).

```mermaid
sequenceDiagram
  participant API as Backend
  participant M as Bộ chạy migration
  participant DB as SQLite
  API->>M: Mở database trước khi nhận yêu cầu
  M->>M: Đọc tệp, kiểm tra tên, số thứ tự và tính checksum
  M->>DB: BEGIN IMMEDIATE
  M->>DB: Tạo hoặc đọc schema_migrations
  M->>M: So khớp lịch sử với bộ tệp hiện tại
  loop Mỗi phiên bản chưa áp dụng
    M->>DB: Chạy SQL, kiểm tra khóa ngoại, ghi lịch sử
  end
  alt Thành công
    M->>DB: COMMIT và bật lại khóa ngoại
    M-->>API: Kết nối sẵn sàng
    API->>API: Lắng nghe HTTP
  else Có lỗi trong giao dịch
    M->>DB: ROLLBACK và bật lại khóa ngoại
    M-->>API: Báo lỗi và dừng khởi động
  end
```

Bảng kỹ thuật `schema_migrations` nằm ngoài các bảng nghiệp vụ. Các cột gồm `version` (khóa chính), `name`, `checksum` SHA-256 và `installed_at` theo UTC. Chuẩn hóa BOM UTF-8 và xuống dòng CRLF/LF trước khi tính checksum. Có thể kiểm tra bằng truy vấn sau.

```sql
SELECT version, name, installed_at, checksum
FROM schema_migrations ORDER BY version;
```

SQLite dành quyền ghi trước khi đọc lịch sử. Khi hai tiến trình cùng khởi động, tiến trình sau chờ tối đa 5 giây để lấy khóa rồi đọc lại lịch sử. Nếu không lấy được khóa, backend báo lỗi. Các thay đổi đang chờ và lịch sử của chúng cùng nằm trong một giao dịch. Nếu một bước lỗi, toàn bộ đợt nâng cấp đó được hoàn tác. Các phiên bản đã commit ở lần khởi động trước được giữ nguyên.

SQLite yêu cầu bật hoặc tắt kiểm tra khóa ngoại bên ngoài giao dịch. Bộ chạy tạm tắt kiểm tra trên kết nối khởi tạo để cho phép dựng lại bảng cha, chạy `PRAGMA foreign_key_check` sau từng tệp và luôn bật lại trước khi trả kết nối. Ứng dụng không phục vụ yêu cầu trong thời gian này.

## Khi cần thay đổi tiếp theo

1. Kiểm tra nhánh chung. Thêm một tệp theo dạng `V<N>__mo_ta.sql`. Số nguyên bắt đầu từ 1, liên tiếp, không trùng, không có số 0 ở đầu. Dùng chữ ASCII, số và dấu gạch dưới cho mô tả.
2. Mô tả rõ cách xử lý các dòng hiện có. Nếu thêm cột bắt buộc, chuẩn bị giá trị hợp lệ cho dữ liệu cũ. Nếu thay CHECK bằng cách dựng lại bảng, sao chép cột tường minh, bảo toàn khóa chính, chỉ mục và quan hệ rồi đối chiếu số dòng.
3. Chỉ viết SQL thực hiện thay đổi. Bộ chạy quản lý giao dịch và khóa ngoại. Không tự COMMIT, đổi PRAGMA, chạy VACUUM hay chỉnh bảng lịch sử trong migration. Bộ kiểm tra hiện chặn cả lệnh END đứng riêng nên chưa hỗ trợ CREATE TRIGGER.
4. Cập nhật hợp đồng dữ liệu, các luồng liên quan và test. Không sửa hoặc đổi tên tệp đã phát hành. Sửa lỗi đã triển khai bằng phiên bản kế tiếp.
5. Kiểm tra database mới, database có dữ liệu ở bản trước và khởi động lại. Với thay đổi có thể mất dữ liệu, sao lưu trước khi triển khai. Rollback của SQLite chỉ bảo vệ giao dịch chưa commit.

Ví dụ minh họa cho một thay đổi tương lai, chưa đưa vào thư mục chạy.

```sql
-- V3__index_requests_by_created_at.sql
CREATE INDEX idx_requests_created_at ON rescue_requests(created_at);
```

## Xử lý sự cố và bằng chứng kiểm thử

- Sai checksum, thiếu phiên bản hoặc code cũ hơn database thì khôi phục bộ tệp đúng từ Git. Không xóa dòng trong lịch sử để chạy lại.
- Nếu SQL hoặc khóa ngoại lỗi, xem tên tệp và lỗi SQLite. Xác minh dữ liệu đầu vào và sửa migration chưa phát hành trên database thử nghiệm trước khi chạy lại.
- [Bộ test](../../src/shared/migrations.test.ts) đối chiếu schema và danh mục, mô phỏng các phiên bản kế tiếp trên SQLite tạm, kiểm tra thứ tự số, chạy lặp, lỗi SQL, khóa ngoại và lịch sử bị sửa. Các phiên bản giả lập chỉ tồn tại trong kiểm thử.
- Để kiểm tra cạnh tranh, có thể chạy hai backend ở hai cổng với cùng `DB_PATH` thử nghiệm đã có V2 và một V3 tăng bộ đếm. Sau khi cả hai trả lời `/api/health`, kiểm tra chỉ có một dòng V3 và bộ đếm chỉ tăng một lần. Thêm V4 có lệnh ghi rồi lệnh SQL sai, khởi động lại và xác minh cổng không mở, dữ liệu và lịch sử vẫn ở V3.
- Khi trình bày thiết kế, có thể dùng sơ đồ trên cho phần khởi động và nhất quán dữ liệu. Phân biệt 11 bảng nghiệp vụ ở mốc V1 với bảng lịch sử kỹ thuật. Migration là trách nhiệm hạ tầng, không phát sinh thêm Use Case của người dùng.
