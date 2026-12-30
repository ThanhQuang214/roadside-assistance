# Rà soát UX độc lập · bản giao A

**Phạm vi đã kiểm tra**

- `roadside-assistance-uiux/docs/uiux/BAO-CAO-RESQROAD.docx`
- `UX UI - pdf/Practice/Thực hành UX.docx`
- `note031226.txt`
- `roadside-assistance-uiux/docs/uiux/A/ResQRoad-P1-P6.pptx` (đối chiếu tiêu đề và chữ trong các slide)
- `KE-HOACH-RESQROAD.md`, mục “Phương án Agency Agents cho các lượt sau”

Đây là rà soát nội dung và bằng chứng. Không rà style, không sửa DOCX/PPTX.

## Sáu điểm nên sửa trước khi nộp hoặc trình bày

### 1. P2 · Chân dung đang dễ bị hiểu là dữ liệu người dùng thật

- **Câu hiện có**: “Hai chân dung giả định được phân biệt theo quyết định người lái cần đưa ra. Hành vi, suy nghĩ và cảm xúc dưới đây là giả thuyết xây từ M1–M3.”
- **Vấn đề**: Câu sau đã có nhãn giả định nhưng phần tên Mai/Nam, hoàn cảnh và cảm xúc ở các bảng vẫn có thể bị thầy hỏi “lấy từ ai”. Đề `Thực hành UX`, Bài 2 yêu cầu tối thiểu 2 persona dựa trên dữ liệu từ Bài 1.
- **Câu thay thế dùng ngay**: “Mai và Nam là **proto-persona dùng để kiểm tra giả thuyết**, được dựng từ ba tình huống M1–M3 và tài liệu công khai; nhóm **chưa có dữ liệu phỏng vấn để gọi đây là persona nghiên cứu**. Các hành vi, suy nghĩ và cảm xúc trong bảng là giả định cần kiểm chứng.”
- **Vị trí liên quan**: P2 · `CHÂN DUNG VÀ HÀNH TRÌNH`, P2 · `STORYBOARD`, và slide “Mai muốn hẹn đúng chỗ. Nam cần biết tổng giá.”

### 2. P1 · Phạm vi phân tích đối thủ cần nói đúng mức bằng chứng

- **Câu hiện có**: “So sánh hai dịch vụ trực tiếp và một phương án gián tiếp”.
- **Vấn đề**: Cách đặt tiêu đề dễ tạo cảm giác đã khảo sát đủ thị trường. Thực tế bảng chỉ dựa trên các nguồn công khai [1]–[3], chưa có quan sát người dùng hoặc kiểm thử trực tiếp từng dịch vụ. Đề Bài 1 yêu cầu phân tích 2–3 đối thủ và rút ra cơ hội, vì vậy cần nói rõ đây là desk research.
- **Câu thay thế dùng ngay**: “**Đối chiếu sơ bộ từ ba nguồn công khai**: hai dịch vụ có quy trình cứu hộ được mô tả và một phương án nhờ người đi đường. Bảng này chỉ nêu những gì nguồn công khai cho biết, chưa đủ để kết luận mức độ phổ biến của khó khăn hay chất lượng UX ngoài thực tế.”
- **Vị trí liên quan**: P1 · `KHÁM PHÁ VẤN ĐỀ`, ngay trước bảng ZuttoRide/Hello Thợ/Nhờ người đi đường; slide “So sánh hai dịch vụ trực tiếp và một phương án gián tiếp”.

### 3. P3 · “Yêu cầu” và “phép thử” đang lẫn với nhau

- **Câu hiện có**: “Mỗi câu chuyện nêu người thực hiện, hành động và lợi ích. Phép kiểm tra đi kèm cho biết nhóm cần quan sát điều gì để đánh giá yêu cầu.”
- **Vấn đề**: Bảng đang trình bày R1–R7 như yêu cầu đã được xác nhận, trong khi T1–T4 mới là nhiệm vụ dự kiến và K1 là kiểm tra logic nội bộ. Thầy có thể hỏi yêu cầu nào đến từ người dùng thật, yêu cầu nào là quyết định thiết kế.
- **Câu thay thế dùng ngay**: “Mỗi user story dưới đây là **đề xuất phạm vi MVP từ các giả thuyết M1–M3**. R1–R7 là **tiêu chí thiết kế có thể kiểm tra**, không phải yêu cầu đã được xác nhận bởi người dùng. T1–T4 là nhiệm vụ thử dự kiến; K1 chỉ kiểm tra logic của bản HTML.”
- **Vị trí liên quan**: P3 · `YÊU CẦU VÀ PHẠM VI MVP`, đoạn mở đầu bảng “Từ nhu cầu của người lái đến bảy user story”.

### 4. P4 · Ranh giới task flow cần nói rõ là của bản thử

- **Câu hiện có**: “Tác vụ gửi kết thúc khi thấy mã đơn #19.”
- **Vấn đề**: Câu này đúng với ranh giới task flow nhóm chọn nhưng dễ bị hiểu là nghiệp vụ đã hoàn tất. Ngay sau đó báo cáo nói công ty chưa báo giá. Cần gắn nhãn “trong prototype” để không lẫn với user flow/nghiệp vụ UC09.
- **Câu thay thế dùng ngay**: “**Trong bản thử này**, task flow ‘gửi yêu cầu’ kết thúc khi người lái thấy mã đơn #19. Đây chỉ là điểm kết thúc thao tác gửi của khách; nghiệp vụ còn tiếp tục qua báo giá, duyệt giá và trạng thái đội xuất phát theo UC09/UC04.”
- **Vị trí liên quan**: P4 · `PHÂN TÍCH NHIỆM VỤ`, đoạn “Luồng tác vụ gửi một yêu cầu”; slide “Task flow kết thúc khi khách nhận mã đơn”.

### 5. P6 · Mức độ H1–H6 là ưu tiên nội bộ, không phải mức độ lỗi từ người dùng

- **Câu hiện có**: “Sáu vấn đề cần kiểm tra trước khi thử” và “Mức độ dưới đây do nhóm ước lượng theo tác động của từng vấn đề.”
- **Vấn đề**: Phần này đã ghi “chưa có số liệu về tần suất”, nhưng các nhãn “H1 · mức 3” vẫn trông như kết quả đánh giá. Đây là kết quả rà bản Figma nội bộ, chưa phải phát hiện usability từ P6.
- **Câu thay thế dùng ngay**: “**Sáu quan sát rà soát nội bộ trên bản Figma** cần được kiểm tra trước phiên thử. Nhãn mức 2/3 là **ưu tiên tạm thời do nhóm ước lượng theo tác động dự kiến**, không phải tần suất hay mức độ lỗi đo từ người dùng. Kết quả P6 sẽ được ghi riêng sau khi có phiên thử.”
- **Vị trí liên quan**: P6 · `RÀ SOÁT NỘI BỘ`, phần mở đầu và bảng H1–H6; slide “Những điểm cần sửa sau khi rà bản Figma”.

### 6. Phụ lục · Phần dùng AI chưa trả lời đủ câu hỏi “làm như thế nào”

- **Câu hiện có**: “Nhóm dùng Codex để đối chiếu yêu cầu môn học, nguồn công khai và đặc tả đơn #19. Từ các tình huống M1–M3, nhóm lập hai chân dung giả định, tách hành trình và truy ngược từng tính năng về nhu cầu.”
- **Vấn đề**: Câu mô tả kết quả chung nhưng chưa nêu input cụ thể, đầu ra nào được giữ/sửa và cách đối chiếu. Vì vậy dễ bị nhận xét là câu viết theo kiểu AI hoặc không tái lập được.
- **Câu thay thế dùng ngay**: “Codex được dùng như công cụ hỗ trợ đối chiếu. **Input** gồm `Thực hành UX.docx`, `note031226.txt`, `use-case.md`, `uc09.md`, nội dung bản Figma/HTML và ba tình huống M1–M3. **Output được nhóm giữ** là bảng liên kết nhu cầu–user story–màn hình và các điểm cần kiểm tra; nhóm tự kiểm tra lại với tài liệu học phần và đặc tả UC09 trước khi đưa vào báo cáo. **Không dùng output AI làm dữ liệu phỏng vấn, persona thực tế hoặc kết quả thử người dùng.** Prompt, ngày dùng và phần chỉnh sửa cần lưu trong nhật ký AI nếu giảng viên yêu cầu truy vết.”
- **Vị trí liên quan**: `PHỤ LỤC · NGUỒN VÀ QUY TRÌNH`, đoạn “Nhóm đã dùng công cụ như thế nào?”; slide “Nhóm dùng AI ở những bước nào?”.

## Dữ liệu thật còn thiếu, cần nói thẳng

1. **P1**: chưa có biên bản hoặc bảng tổng hợp **tối thiểu 3 phỏng vấn người dùng mục tiêu**. Vì vậy insight, persona, journey map và phát biểu “người lái cần…” hiện là giả thuyết hoặc suy luận từ nguồn công khai.
2. **P6**: chưa có phiên thử với **ít nhất 2 người dùng**, nên chưa được trình bày H1–H6, T1–T4, tỷ lệ hoàn thành, thời gian, lỗi, trợ giúp hay mức hài lòng như kết quả thực nghiệm. Phiếu trong phụ lục hiện vẫn trống.
3. Các số **160.000 đ, 145.000 đ, 190.000 đ, 20 phút, 30 phút** và thời gian chuyển trạng thái **1,2/5/6 giây** là dữ liệu minh họa/mô phỏng của prototype. Khi trình bày cần gọi đúng là “minh họa” hoặc “mô phỏng”, không gọi là dữ liệu thị trường hay dữ liệu người dùng.
4. Bằng chứng K1 là **kiểm tra logic mã HTML/DOM**, có giá trị cho tính đúng của luồng dữ liệu nhưng không chứng minh người dùng hiểu giao diện hay hoàn thành nhiệm vụ.

## Kỹ thuật áp dụng từ Agency Agents

Tham khảo vai trò **UX Researcher** và **Reality Checker** trong mục “Phương án Agency Agents” của `KE-HOACH-RESQROAD.md`. Kỹ thuật áp dụng là **bảng claim–evidence–status**: với mỗi câu kết luận, ghi nguồn/bằng chứng, trạng thái `dữ liệu thật`, `rà nội bộ`, `giả thuyết` hoặc `kế hoạch thử`, rồi chỉ dùng ngôn ngữ chắc chắn tương ứng. Bản rà soát này dùng kỹ thuật đó để bắt sáu chỗ cần sửa và tách riêng các khoảng trống P1/P6.

## Giới hạn rà soát

Chưa mở hoặc kiểm tra trực tiếp quyền/chuyển động trong Figma. Chưa chạy phiên thử người dùng. Chưa kiểm tra phân trang Word và chưa đánh giá hình thức trình bày.
