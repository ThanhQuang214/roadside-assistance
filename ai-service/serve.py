"""S1 – dịch vụ AI: POST /classify {description} → {incidentType, urgency, confidence}; GET /health.
Huấn luyện lại từ CSV lúc khởi động (< 2 giây) nên không cần file mô hình. Backend Node gọi qua AI_URL (mặc định http://localhost:8001).
Chạy: python ai-service/serve.py   (cổng: biến môi trường AI_PORT)
"""
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from classifier import Classifier, load


def train_all() -> Classifier:
    """Mô hình phục vụ học trên cả hai tập (đánh giá độc lập đã làm ở train.py)."""
    texts, incidents, urgencies = (a + b for a, b in zip(load('dataset.csv'), load('test_handwritten.csv')))
    return Classifier(texts, incidents, urgencies)


def make_handler(model: Classifier):
    class Handler(BaseHTTPRequestHandler):
        def send(self, status: int, body: dict):
            data = json.dumps(body, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            self.send(200, {'ok': True}) if self.path == '/health' else self.send(404, {'error': 'not found'})

        def do_POST(self):
            if self.path != '/classify':
                return self.send(404, {'error': 'not found'})
            try:
                body = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
            except (ValueError, UnicodeDecodeError):
                return self.send(400, {'error': 'invalid json'})
            description = body.get('description') if isinstance(body, dict) else None
            if not isinstance(description, str) or not description.strip() or len(description) > 1000:
                return self.send(400, {'error': 'description must be a non-empty string (<= 1000 chars)'})
            self.send(200, model.classify(description))

        def log_message(self, fmt, *args):  # gọn log: chỉ in lỗi
            if not str(args[1]).startswith('2'):
                super().log_message(fmt, *args)

    return Handler


if __name__ == '__main__':
    port = int(os.environ.get('AI_PORT', 8001))
    server = ThreadingHTTPServer(('127.0.0.1', port), make_handler(train_all()))
    print(f'AI service (S1): http://localhost:{port}/classify')
    server.serve_forever()
