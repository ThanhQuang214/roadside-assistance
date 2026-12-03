# Kết quả đánh giá mô hình phân loại sự cố (S1)

Tập huấn luyện: 420 câu bán tổng hợp (`data/dataset.csv`) · tập kiểm thử: 98 câu viết tay độc lập (`data/test_handwritten.csv`). F1 = macro-F1.

| Nhiệm vụ | Mô hình | CV 5-fold Accuracy | CV 5-fold F1 | Test viết tay Accuracy | Test viết tay F1 |
|---|---|---|---|---|---|
| incidentType | TF-IDF + Logistic Regression | 0.983 | 0.983 | 0.898 | 0.895 |
| incidentType | TF-IDF + Linear SVM | 0.988 | 0.988 | 0.918 | 0.917 |
| urgency | TF-IDF + Logistic Regression | 0.902 | 0.891 | 0.898 | 0.875 |
| urgency | TF-IDF + Linear SVM | 0.921 | 0.910 | 0.857 | 0.831 |

## incidentType – Logistic Regression trên tập viết tay

```
                precision    recall  f1-score   support

     FLAT_TIRE      1.000     1.000     1.000        14
  DEAD_BATTERY      0.846     0.786     0.815        14
   OUT_OF_FUEL      0.933     1.000     0.966        14
ENGINE_FAILURE      0.737     1.000     0.848        14
      ACCIDENT      0.923     0.857     0.889        14
       LOCKOUT      1.000     1.000     1.000        14
         OTHER      0.900     0.643     0.750        14

      accuracy                          0.898        98
     macro avg      0.906     0.898     0.895        98
  weighted avg      0.906     0.898     0.895        98
```

Ma trận nhầm lẫn (hàng = nhãn đúng, cột = dự đoán):

| | FLAT_TIRE | DEAD_BATTERY | OUT_OF_FUEL | ENGINE_FAILURE | ACCIDENT | LOCKOUT | OTHER |
|---|---|---|---|---|---|---|---|
| **FLAT_TIRE** | 14 | 0 | 0 | 0 | 0 | 0 | 0 |
| **DEAD_BATTERY** | 0 | 11 | 0 | 3 | 0 | 0 | 0 |
| **OUT_OF_FUEL** | 0 | 0 | 14 | 0 | 0 | 0 | 0 |
| **ENGINE_FAILURE** | 0 | 0 | 0 | 14 | 0 | 0 | 0 |
| **ACCIDENT** | 0 | 0 | 0 | 1 | 12 | 0 | 1 |
| **LOCKOUT** | 0 | 0 | 0 | 0 | 0 | 14 | 0 |
| **OTHER** | 0 | 2 | 1 | 1 | 1 | 0 | 9 |

Câu dự đoán sai:

- "Xe đang chở bà cụ đi viện thì tắt máy dọc đường, đề lại không lên, bảng táp lô tối om" → `ENGINE_FAILURE` (đúng: `DEAD_BATTERY`)
- "Kẹt ở bãi gửi xe tầng hầm trung tâm thương mại vì xe hết bình, không vội" → `ENGINE_FAILURE` (đúng: `DEAD_BATTERY`)
- "Đỗ xe xem phim 3 tiếng bật đèn cabin, ra về không nổ được máy" → `ENGINE_FAILURE` (đúng: `DEAD_BATTERY`)
- "Đâm phải con chó chạy qua đường, đầu xe vỡ, két nước chảy" → `ENGINE_FAILURE` (đúng: `ACCIDENT`)
- "Va chạm với xe buýt, kính chắn gió nứt toác" → `OTHER` (đúng: `ACCIDENT`)
- "Phanh xe tự nhiên mất tác dụng khi đang xuống dốc" → `OUT_OF_FUEL` (đúng: `OTHER`)
- "Đèn pha cả hai bên đều tắt, đường tối không đi được" → `DEAD_BATTERY` (đúng: `OTHER`)
- "Bánh xe rơi xuống rãnh thoát nước, không kéo lên được" → `ENGINE_FAILURE` (đúng: `OTHER`)
- "Còi xe kêu liên tục không tắt được, xe đang trong gara" → `DEAD_BATTERY` (đúng: `OTHER`)
- "Rơ moóc kéo theo bị gãy chốt nối, phải dừng bên đường" → `ACCIDENT` (đúng: `OTHER`)

## urgency – Logistic Regression trên tập viết tay

```
              precision    recall  f1-score   support

         LOW      0.917     0.786     0.846        14
      MEDIUM      0.919     0.934     0.927        61
        HIGH      0.833     0.870     0.851        23

    accuracy                          0.898        98
   macro avg      0.890     0.863     0.875        98
weighted avg      0.899     0.898     0.898        98
```

Ma trận nhầm lẫn (hàng = nhãn đúng, cột = dự đoán):

| | LOW | MEDIUM | HIGH |
|---|---|---|---|
| **LOW** | 11 | 2 | 1 |
| **MEDIUM** | 1 | 57 | 3 |
| **HIGH** | 0 | 3 | 20 |

Câu dự đoán sai:

- "Chạy xe dầu mà cạn dầu giữa quốc lộ 6 đoạn dốc Cun" → `MEDIUM` (đúng: `HIGH`)
- "Xe để gara cả tháng giờ nổ máy kêu lạ, khói đen, không gấp" → `MEDIUM` (đúng: `LOW`)
- "Tôi bị trượt bánh ngã xe, chân hơi đau, xe gãy càng" → `MEDIUM` (đúng: `HIGH`)
- "Va quẹt nhẹ khi lùi trong bãi đỗ, chỉ trầy xước nhưng đèn hậu vỡ" → `HIGH` (đúng: `MEDIUM`)
- "Con tôi tự đi xe điện va vào cột, xe hỏng, cháu không sao" → `HIGH` (đúng: `MEDIUM`)
- "Để chìa trong cốp rồi đóng cốp lại, đang ở nhà nên không gấp" → `MEDIUM` (đúng: `LOW`)
- "Đánh mất chùm chìa khóa lúc đi chợ, xe đang dựng ngoài đường" → `HIGH` (đúng: `MEDIUM`)
- "Khóa cửa bị kẹt, ấn remote không mở được, người già đang ngồi trong xe" → `MEDIUM` (đúng: `HIGH`)
- "Xe bị lún bánh trong bãi bùn, đạp ga chỉ quay tại chỗ" → `LOW` (đúng: `MEDIUM`)
- "Còi xe kêu liên tục không tắt được, xe đang trong gara" → `HIGH` (đúng: `LOW`)
