"""Đánh giá mô hình phân loại sự cố: so sánh Logistic Regression và Linear SVM, ghi kết quả vào metrics.md (chèn báo cáo).

- Kiểm chứng chéo 5 lớp (stratified) trên data/dataset.csv – tập bán tổng hợp, điểm thường cao vì câu cùng mẫu.
- Kiểm thử trên data/test_handwritten.csv – câu viết tay, không dùng khi huấn luyện → con số thực tế để báo cáo.
Chạy: python ai-service/train.py
"""
from pathlib import Path

from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict

from classifier import INCIDENT_TYPES, URGENCIES, build, load

TASKS = [('incidentType', 1, INCIDENT_TYPES), ('urgency', 2, URGENCIES)]
MODELS = {'logreg': 'TF-IDF + Logistic Regression', 'svm': 'TF-IDF + Linear SVM'}


def main():
    train, test = load('dataset.csv'), load('test_handwritten.csv')
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    lines = [
        '# Kết quả đánh giá mô hình phân loại sự cố (S1)', '',
        f'Tập huấn luyện: {len(train[0])} câu bán tổng hợp (`data/dataset.csv`) · '
        f'tập kiểm thử: {len(test[0])} câu viết tay độc lập (`data/test_handwritten.csv`). F1 = macro-F1.', '',
        '| Nhiệm vụ | Mô hình | CV 5-fold Accuracy | CV 5-fold F1 | Test viết tay Accuracy | Test viết tay F1 |',
        '|---|---|---|---|---|---|',
    ]
    details = []
    for task, col, labels in TASKS:
        for kind, name in MODELS.items():
            cv_pred = cross_val_predict(build(kind), train[0], train[col], cv=cv)
            pred = build(kind).fit(train[0], train[col]).predict(test[0])
            lines.append(f'| {task} | {name} | {accuracy_score(train[col], cv_pred):.3f} | {f1_score(train[col], cv_pred, average="macro"):.3f}'
                         f' | {accuracy_score(test[col], pred):.3f} | {f1_score(test[col], pred, average="macro"):.3f} |')
            if kind == 'logreg':  # mô hình đang phục vụ (cần xác suất cho confidence)
                cm = confusion_matrix(test[col], pred, labels=labels)
                details += [f'## {task} – Logistic Regression trên tập viết tay', '', '```',
                            classification_report(test[col], pred, labels=labels, digits=3, zero_division=0).rstrip(), '```', '',
                            'Ma trận nhầm lẫn (hàng = nhãn đúng, cột = dự đoán):', '',
                            '| | ' + ' | '.join(labels) + ' |', '|---' * (len(labels) + 1) + '|']
                details += [f'| **{labels[i]}** | ' + ' | '.join(str(v) for v in row) + ' |' for i, row in enumerate(cm)]
                details += ['', 'Câu dự đoán sai:', '']
                details += [f'- "{t}" → `{p}` (đúng: `{y}`)' for t, y, p in zip(test[0], test[col], pred) if y != p] or ['- (không có)']
                details.append('')
    report = '\n'.join(lines + [''] + details)
    (Path(__file__).parent / 'metrics.md').write_text(report, encoding='utf-8')
    print(report)


if __name__ == '__main__':
    main()
