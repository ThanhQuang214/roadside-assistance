"""Kiểm thử S1: chuẩn hóa tiếng Việt, mô hình phân loại câu rõ ràng, HTTP /classify trả đúng dạng. Chạy: python ai-service/test_serve.py"""
import json
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer

from classifier import INCIDENT_TYPES, URGENCIES, normalize
from serve import make_handler, train_all


class ServeTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.model = train_all()
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), make_handler(cls.model))
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.url = f'http://127.0.0.1:{cls.server.server_port}'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def post(self, body):
        req = urllib.request.Request(self.url + '/classify', data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            with e:
                return e.code, json.loads(e.read())

    def test_normalize(self):
        self.assertEqual(normalize('Xe ĐỀ không NỔ'), 'xe de khong no')

    def test_classify_clear_cases(self):
        cases = {'Xe máy bị thủng lốp, phải dắt bộ': 'FLAT_TIRE', 'het xang giua duong roi': 'OUT_OF_FUEL',
                 'Để quên chìa khóa trong xe, cửa đã khóa': 'LOCKOUT', 'Bị ô tô đâm từ phía sau, xe móp nặng': 'ACCIDENT'}
        for text, label in cases.items():
            self.assertEqual(self.model.classify(text)['incidentType'], label, text)
        self.assertEqual(self.model.classify('Xe chết máy trên cao tốc, trời tối, đang chở con nhỏ')['urgency'], 'HIGH')

    def test_http(self):
        status, body = self.post({'description': 'Ắc quy hết điện, đề không nổ'})
        self.assertEqual(status, 200)
        self.assertIn(body['incidentType'], INCIDENT_TYPES)
        self.assertIn(body['urgency'], URGENCIES)
        self.assertTrue(0 <= body['confidence'] <= 1)
        self.assertEqual(self.post({'description': '  '})[0], 400)
        self.assertEqual(self.post([1, 2])[0], 400)


if __name__ == '__main__':
    unittest.main()
