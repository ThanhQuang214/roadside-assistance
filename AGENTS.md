# Roadside Assistance · hướng dẫn cho agent

## Khi thay đổi SQLite

Đọc [quy trình migration](docs/design/sqlite-migrations.md), [hợp đồng dữ liệu](docs/contracts/schema.sql) và [hợp đồng API](docs/contracts/api-contract.md). Kiểm tra `git status -sb` vì các thành viên có thể cùng làm việc trên checkout này.

- Xem phiên bản lớn nhất trong `db/migrations/`. Tạo tệp SQL mới theo mẫu `V<N>__mo_ta.sql`, với N là số kế tiếp. Giữ nguyên tên, nội dung và thứ tự các migration đã chia sẻ. Kiểm tra lại số phiên bản trước khi gộp nhánh.
- Dùng [openDb](src/shared/db.ts) cho mọi điểm mở SQLite của ứng dụng. Backend chạy migration trước khi lắng nghe. Không thêm ALTER TABLE vào router, seed hoặc luồng khởi động khác.
- Đồng bộ `docs/contracts/schema.sql` với cấu trúc nghiệp vụ sau migration. Rà soát API, State, UI, dữ liệu mẫu và tài liệu kỹ thuật bị ảnh hưởng. Tách dữ liệu demo khỏi migration.
- Viết test trên database trống và trên bản có dữ liệu ở phiên bản ngay trước. Kiểm tra mở lại, dữ liệu được giữ, ràng buộc, lịch sử và rollback. Tham khảo [migrations.test.ts](src/shared/migrations.test.ts). Không tự suy diễn các sự kiện nghiệp vụ chưa từng được ghi nhận.
- Chạy `npm run typecheck` và `npm run test:all`. Khi sửa giao diện, chạy thêm `npm run build`. Dùng SQLite trong RAM hoặc tệp tạm. `npm run test:system` ghi dữ liệu, chỉ chạy với API trỏ tới database thử nghiệm riêng đã seed.
- Nếu checksum sai hoặc có schema lạ, báo nguyên nhân và giữ nguyên dữ liệu. Không xóa database, sửa lịch sử, ép baseline hoặc seed lại để che lỗi. Không đưa tệp database và dữ liệu cá nhân vào Git.
