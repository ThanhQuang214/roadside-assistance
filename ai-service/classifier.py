"""S1 – AISubsystem: phân loại mô tả sự cố tiếng Việt → loại sự cố + mức khẩn cấp (TF-IDF + Logistic Regression / SVM).
Dùng chung cho train.py (đánh giá) và serve.py (phục vụ POST /classify). Thiết kế: docs/design/M1-tuan3-ai-phan-loai.md.
"""
import csv
import unicodedata
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline, make_union
from sklearn.svm import LinearSVC

DATA = Path(__file__).parent / 'data'
INCIDENT_TYPES = ['FLAT_TIRE', 'DEAD_BATTERY', 'OUT_OF_FUEL', 'ENGINE_FAILURE', 'ACCIDENT', 'LOCKOUT', 'OTHER']
URGENCIES = ['LOW', 'MEDIUM', 'HIGH']


def normalize(text: str) -> str:
    """Chữ thường + bỏ dấu (kể cả đ → d): "Thủng lốp" và "thung lop" thành cùng một chuỗi."""
    text = unicodedata.normalize('NFD', text.lower()).replace('đ', 'd')
    return ''.join(c for c in text if unicodedata.category(c) != 'Mn')


def load(name: str):
    """Đọc CSV (text, incident_type, urgency) → (danh sách câu, nhãn sự cố, nhãn khẩn cấp)."""
    with open(DATA / name, encoding='utf-8', newline='') as f:
        rows = list(csv.DictReader(f))
    return [r['text'] for r in rows], [r['incident_type'] for r in rows], [r['urgency'] for r in rows]


def build(kind: str = 'logreg'):
    """TF-IDF từ (1–2 gram) + ký tự (2–5 gram, chịu được gõ sai/thiếu dấu) → bộ phân lớp tuyến tính."""
    features = make_union(
        TfidfVectorizer(preprocessor=normalize, ngram_range=(1, 2), sublinear_tf=True),
        TfidfVectorizer(preprocessor=normalize, analyzer='char_wb', ngram_range=(2, 5), sublinear_tf=True),
    )
    clf = LogisticRegression(C=10, max_iter=2000) if kind == 'logreg' else LinearSVC(C=1)
    return make_pipeline(features, clf)


class Classifier:
    """Hai mô hình Logistic Regression độc lập (loại sự cố, mức khẩn cấp); LR cho xác suất → confidence."""

    def __init__(self, texts, incident_labels, urgency_labels):
        self.incident = build().fit(texts, incident_labels)
        self.urgency = build().fit(texts, urgency_labels)

    def classify(self, description: str) -> dict:
        proba = self.incident.predict_proba([description])[0]
        best = proba.argmax()
        return {
            'incidentType': str(self.incident.classes_[best]),
            'urgency': str(self.urgency.predict([description])[0]),
            'confidence': round(float(proba[best]), 3),
        }
