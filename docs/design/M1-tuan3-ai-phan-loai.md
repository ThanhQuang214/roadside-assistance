# M1 – Tuần 3: Tính năng AI cơ bản – Phân loại sự cố từ văn bản

Hệ thống hỗ trợ sự cố xe trên đường · Người phụ trách: M1 · Use Case: **UC03 bước 4** (phân tích mô tả, gợi ý dịch vụ) và nhánh **4.1** (AI lỗi → tự chọn).
Actor ngoài: **S1 – Dịch vụ AI**. Hợp đồng: [api-contract.md §3.3, §4](../contracts/api-contract.md) · Bảng `incident_classifications` trong [schema.sql](../contracts/schema.sql).

Sơ đồ viết bằng Mermaid (dán vào <https://mermaid.live> để xuất PNG cho báo cáo).

---

## 1. Mã nguồn

| File | Lớp thiết kế | Nội dung |
|---|---|---|
| [`src/matching-ai/ai-subsystem.ts`](../../src/matching-ai/ai-subsystem.ts) | `IAiSubsystem`, `HttpAiSubsystem`, `getAiSubsystem()` | Phân hệ giao tiếp S1 (thay `AIBoundary` của lớp phân tích), timeout 5 giây, kiểm tra nhãn trả về |
| [`src/matching-ai/matching.api.ts`](../../src/matching-ai/matching.api.ts) | `MatchingController.classify` | `POST /api/ai/classify`: validate mô tả → gọi S1 → thêm `suggestedServiceTypeCode` (§4) → 503 khi S1 lỗi |
| [`ai-service/classifier.py`](../../ai-service/classifier.py) | `Classifier`, `normalize`, `build` | Pipeline TF-IDF (từ + ký tự) + Logistic Regression; 2 mô hình: loại sự cố, mức khẩn cấp |
| [`ai-service/serve.py`](../../ai-service/serve.py) | `ClassifyHandler` | Dịch vụ HTTP `POST /classify`, `GET /health` (thư viện chuẩn `http.server`), huấn luyện lúc khởi động |
| [`ai-service/train.py`](../../ai-service/train.py) | – | Đánh giá LR vs SVM, ghi [`ai-service/metrics.md`](../../ai-service/metrics.md) |
| [`ai-service/gen_dataset.py`](../../ai-service/gen_dataset.py) | – | Sinh tập huấn luyện bán tổng hợp `data/dataset.csv` (seed cố định) |
| [`ai-service/data/test_handwritten.csv`](../../ai-service/data/test_handwritten.csv) | – | 98 câu viết tay độc lập để đánh giá |
| [`ai-service/test_serve.py`](../../ai-service/test_serve.py), [`src/matching-ai/matching.test.ts`](../../src/matching-ai/matching.test.ts) | Test | Chuẩn hóa, câu rõ nghĩa, HTTP; phía Node: gọi S1 giả lập, 400/403/503, timeout |

UI không đổi so với Tuần 2: [`CreateRequestPage.tsx`](../../src/rescue-request/CreateRequestPage.tsx) đã gọi `/ai/classify` (timeout 5 giây phía client) và chạy nhánh tự chọn khi lỗi.

**Đổi so với Tech Stack Tuần 1:** S1 dùng `http.server` của thư viện chuẩn Python thay cho FastAPI – chỉ có một endpoint, bớt một phụ thuộc (chỉ cần `scikit-learn`). Interface HTTP giữ nguyên nên đổi sang FastAPI sau này không ảnh hưởng backend.

---

## 2. Thiết kế giao diện hệ thống ngoài – AISubsystem (báo cáo 3.3.1)

### 2.1 Biểu đồ lớp

```mermaid
classDiagram
  direction LR
  class MatchingController {
    <<control – matching.api.ts>>
    +classify(description) ClassifyResponse
  }
  class IAiSubsystem {
    <<interface>>
    +classify(description) Promise~AiClassification~
  }
  class HttpAiSubsystem {
    <<subsystem proxy>>
    +baseUrl = env AI_URL
    +timeoutMs = 5000
    +classify(description) Promise~AiClassification~
  }
  class AiClassification {
    <<value>>
    +incidentType: IncidentType
    +urgency: LOW / MEDIUM / HIGH
    +confidence: 0..1
  }
  class ClassifyHandler {
    <<S1 – serve.py>>
    +POST /classify
    +GET /health
  }
  class Classifier {
    <<S1 – classifier.py>>
    -incident: Pipeline
    -urgency: Pipeline
    +classify(description) dict
  }
  class Pipeline {
    <<scikit-learn>>
    TfidfVectorizer(word 1–2) + TfidfVectorizer(char_wb 2–5)
    LogisticRegression(C=10)
  }
  MatchingController --> IAiSubsystem : getAiSubsystem()
  IAiSubsystem <|.. HttpAiSubsystem
  HttpAiSubsystem ..> AiClassification
  HttpAiSubsystem ..> ClassifyHandler : HTTP JSON, timeout 5 s
  ClassifyHandler --> Classifier
  Classifier *-- "2" Pipeline
```

### 2.2 Đặc tả interface

| Thành phần | Đặc tả |
|---|---|
| `IAiSubsystem.classify(description)` | Trả `{ incidentType, urgency, confidence }`. Lỗi mạng, HTTP ≠ 2xx, quá `timeoutMs`, nhãn ngoài 7 nhãn §4 hoặc `confidence` ∉ [0,1] → **ném lỗi** (không đoán bừa). |
| S1 `POST /classify` | Body `{ "description": string }` (khác rỗng, ≤ 1000 ký tự; sai → 400). Trả `200 { incidentType, urgency, confidence }`, `confidence` làm tròn 3 chữ số. |
| `POST /api/ai/classify` (backend) | Mô tả 10–500 ký tự sau trim (sai → `400 field: description`). S1 lỗi → `503 AI_UNAVAILABLE` + ghi log cảnh báo. Thành công → thêm `suggestedServiceTypeCode` theo §4 (`OTHER` → `null`) và `source: "AI"`. |
| Cấu hình | `AI_URL` (backend), `AI_PORT` (dịch vụ Python, mặc định 8001). |

Đổi mô hình (ví dụ LLM ở Tuần 4) chỉ cần cài một lớp mới hiện thực `IAiSubsystem` – controller và UI không đổi (cùng mẫu với `IMapsSubsystem` Tuần 2).

---

## 3. Luồng xử lý mô tả văn bản → nhãn sự cố + mức khẩn cấp

1. **Chuẩn hóa** `normalize()`: chữ thường, bỏ dấu tiếng Việt (kể cả `đ → d`) → "Thủng lốp" và "thung lop" là cùng một chuỗi (người dùng hay gõ không dấu khi vội).
2. **Đặc trưng**: ghép 2 bộ TF-IDF (`sublinear_tf`): n-gram **từ** 1–2 (bắt cụm "het xang", "thung lop") và n-gram **ký tự** 2–5 trong từng từ (chịu được gõ sai, viết tắt "k de dc").
3. **Phân lớp**: hai mô hình Logistic Regression độc lập cùng đặc trưng – một cho 7 nhãn `incidentType`, một cho 3 mức `urgency`.
4. **Độ tin cậy** = xác suất lớn nhất của mô hình loại sự cố (`predict_proba`) – UI hiển thị "độ tin cậy N%". Vì cần xác suất nên mô hình phục vụ là **LR**, không phải SVM.
5. **Gợi ý dịch vụ**: backend ánh xạ nhãn → loại dịch vụ theo bảng §4; S03 chọn sẵn loại dịch vụ, người dùng vẫn đổi được.

### 3.1 Biểu đồ trình tự – UC03 bước 3–5 (gồm 4.1)

```mermaid
sequenceDiagram
  autonumber
  actor A2 as Người gặp sự cố (A2)
  participant V as RescueRequestForm (S02)
  participant MC as MatchingController
  participant AI as HttpAiSubsystem
  participant S1 as S1 – AI service (Python)
  participant M as Classifier (LR × 2)

  A2->>V: Nhập mô tả, "Phân tích & Tìm cứu hộ"
  V->>V: validateRequestDraft (mô tả 10–500 ký tự…)
  V->>MC: POST /api/ai/classify { description } (client timeout 5 s)
  MC->>MC: kiểm tra mô tả (sai → 400 field description)
  MC->>AI: classify(description)
  AI->>S1: POST /classify (AbortSignal.timeout 5 s)
  S1->>M: normalize → TF-IDF → predict_proba / predict
  M-->>S1: incidentType, urgency, confidence
  alt S1 trả đúng định dạng
    S1-->>AI: 200 { incidentType, urgency, confidence }
    AI-->>MC: AiClassification
    MC-->>V: 200 { …, suggestedServiceTypeCode (§4), source: "AI" }
    V->>V: S03: "AI nhận định: Thủng / hỏng lốp · khẩn cấp Cao (91%)", chọn sẵn "Vá / thay lốp"
  else 4.1 – S1 tắt / lỗi / quá 5 giây / nhãn lạ
    AI--xMC: Error
    MC-->>V: 503 AI_UNAVAILABLE
    V->>V: S03: "Chưa phân tích tự động được…", người dùng tự chọn dịch vụ (source MANUAL)
  end
  V->>MC: GET /matching/companies?serviceTypeCode=… (Tuần 2)
```

---

## 4. Tập dữ liệu

| Tập | Số câu | Cách tạo | Phân bố |
|---|---|---|---|
| `data/dataset.csv` (huấn luyện) | 420 (60/nhãn × 7) | **Bán tổng hợp**: `gen_dataset.py` ghép cụm từ viết tay – ~15 triệu chứng/nhãn, 15 loại xe, 27 địa điểm theo mức nguy hiểm, tình huống thêm ("trời tối và mưa to", "không vội lắm"), 9 mẫu câu; 15% câu bỏ dấu. Seed 42 → chạy lại ra đúng file. | urgency: HIGH 156 · MEDIUM 183 · LOW 81 |
| `data/test_handwritten.csv` (đánh giá) | 98 (14/nhãn × 7) | **Viết tay độc lập**, văn phong khác (câu ngắn, tiếng lóng, không dấu, viết tắt) và nhiều ca khó: "đề không nổ" (ắc quy hay động cơ?), "bơm xăng hỏng", "chết máy khi lội nước". | urgency: HIGH 23 · MEDIUM 61 · LOW 14 |

**Quy tắc gán mức khẩn cấp** (áp cho cả hai tập): mặc định **MEDIUM**; **HIGH** khi có dấu hiệu nguy hiểm (cao tốc, cầu, hầm, đèo, đêm/mưa, trẻ nhỏ, khói/cháy, người bị thương, mất phanh); **LOW** khi xe ở chỗ an toàn (nhà, hầm chung cư, bãi xe) hoặc người dùng nói "không vội", và triệu chứng không nặng. Tai nạn tối thiểu MEDIUM.

---

## 5. Kết quả đánh giá (chạy `python ai-service/train.py`, chi tiết: [metrics.md](../../ai-service/metrics.md))

| Nhiệm vụ | Mô hình | CV 5-fold Acc | CV 5-fold F1 | **Test viết tay Acc** | **Test viết tay F1** |
|---|---|---|---|---|---|
| incidentType | TF-IDF + Logistic Regression | 0.983 | 0.983 | **0.898** | **0.895** |
| incidentType | TF-IDF + Linear SVM | 0.988 | 0.988 | 0.918 | 0.917 |
| urgency | TF-IDF + Logistic Regression | 0.902 | 0.891 | **0.898** | **0.875** |
| urgency | TF-IDF + Linear SVM | 0.921 | 0.910 | 0.857 | 0.831 |

F1 = macro-F1. Nhận xét để đưa vào báo cáo:
- Điểm kiểm chứng chéo (~0.98) **cao hơn thực tế** vì câu trong tập bán tổng hợp cùng mẫu; con số dùng để báo cáo là **tập viết tay: ~0.90** cho cả hai nhiệm vụ.
- SVM nhỉnh hơn LR ở loại sự cố (+2 điểm) nhưng không có xác suất; hệ thống chọn **LR** để có `confidence` hiển thị cho người dùng.
- Nhầm lẫn chính: `DEAD_BATTERY → ENGINE_FAILURE` (4/14 – "đề không nổ" xuất hiện ở cả hai) và `OTHER` (recall 0.64 – nhóm "khác" không có từ khóa chung). Đây đúng là các ca người thật cũng dễ nhầm; UI cho đổi loại dịch vụ nên sai nhãn không chặn luồng.
- **Lần lặp:** bản sinh dữ liệu đầu tiên luôn kèm địa điểm trong câu → mức khẩn cấp trên tập viết tay chỉ đạt 0.541 (câu không nêu địa điểm bị đoán HIGH). Bản hiện tại thêm 30% câu không có địa điểm (mặc định MEDIUM) → 0.898. Vì đã nhìn kết quả tập viết tay khi sửa bộ sinh, con số này có thể hơi lạc quan – xem mục 7.

---

## 6. Kết quả kiểm thử

| Bộ test | Nội dung | Kết quả |
|---|---|---|
| `python ai-service/test_serve.py` | `normalize` bỏ dấu; 4 câu rõ nghĩa đúng nhãn; câu nguy hiểm → HIGH; HTTP 200 đúng định dạng, 400 khi rỗng / sai JSON | 3/3 pass |
| `matching.test.ts` – `POST /ai/classify` | S1 giả lập: trả đúng dạng + `suggestedServiceTypeCode` (TIRE; OTHER → null), mô tả được trim trước khi gửi; mô tả ngắn → 400; COMPANY → 403; nhãn lạ → 503; S1 lỗi 500 → 503; timeout 50 ms → ném lỗi | pass |
| Chạy thật (S1 + backend + UI) | "Xe máy bị thủng lốp sau trên cao tốc…" → S03 hiện "Thủng / hỏng lốp · khẩn cấp Cao", chọn sẵn "Vá / thay lốp"; tắt S1 → nhánh tự chọn | xem mục kiểm tra trình duyệt trong README |

---

## 7. Việc còn mở

1. Tách thêm tập **dev** riêng để chỉnh bộ sinh dữ liệu, giữ tập viết tay chỉ dùng một lần cho số liệu báo cáo; bổ sung mô tả thật từ người dùng thử.
2. Ngưỡng tin cậy (ví dụ < 0.4 → `OTHER`, để người dùng tự chọn) – hiện UI chỉ hiển thị độ tin cậy.
3. Tuần 4 (nếu dư thời gian): `LlmAiSubsystem` hiện thực cùng `IAiSubsystem` để gợi ý cách tự xử lý.
