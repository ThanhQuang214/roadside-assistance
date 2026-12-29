-- Mốc gần nhất khi công ty điều chỉnh thời gian còn lại trên đường.
-- Đơn chưa có mốc tiếp tục dùng started_at và tiến độ ban đầu bằng 0.
ALTER TABLE rescue_requests ADD COLUMN eta_updated_at TEXT;
ALTER TABLE rescue_requests ADD COLUMN eta_progress REAL NOT NULL DEFAULT 0 CHECK (eta_progress BETWEEN 0 AND 1);
