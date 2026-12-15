# Sơ đồ cho báo cáo (PlantUML)

Nguồn `.puml` của các sơ đồ trình tự (mục 2.1) và Biểu đồ lớp phân tích tổng thể (mục 2.2), kèm ảnh `.png` đã chèn vào báo cáo. Sửa `.puml` rồi vẽ lại (cần Java và [plantuml.jar](https://github.com/plantuml/plantuml/releases)):

```bash
java -jar plantuml.jar -charset UTF-8 -tpng docs/report/diagrams/*.puml
```

`_style.iuml` giữ kiểu ký hiệu boundary/control/entity giống sơ đồ Astah của UC03/UC05; `_seq.iuml` thêm đánh số thông điệp dạng `1:`.
