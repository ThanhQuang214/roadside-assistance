# ResQRoad · Bắt đầu công việc nhóm UI/UX

Hai người làm song song trên nhánh **`uiux/resqroad`**. Đọc [luồng v1](PHAM-VI.md), [tiến độ A](A/TIEN-DO.md) và [tiến độ B](B/TIEN-DO.md). Mở [lưới sơ đồ Figma](https://www.figma.com/design/kP2ahc3tZmJpr62NAzzwJP/ResQRoad?node-id=5-2) hoặc [bộ sơ đồ ngoại tuyến](A/luong/index.html) khi bảo vệ. B tập trung [kiểm tra bản mẫu](A/figma-flows/README.md), không cần vẽ lại luồng trên Figma. Xem [mốc 21](A/TIEN-DO.md). Dùng [18 slide](A/ResQRoad-P1-P6.pptx) để tập. Bộ 10 slide và prompt khởi tạo ở cuối trang chỉ để tham khảo.

| Người | Tự quyết và chịu trách nhiệm tới bản cuối | Giao sớm để người kia dùng |
|---|---|---|
| **A · UX và Word** | P1–P3, logic P4, kịch bản và phân tích P6, ghép báo cáo Word. Soạn sẵn tiêu đề, ý chính, nguồn và lời nói cho slide nghiên cứu, luồng và đánh giá. | Luồng đã có ở [PHAM-VI.md](PHAM-VI.md). Đẩy dần nội dung trình chiếu vào `A/NOI-DUNG-SLIDE.md` theo từng phần. |
| **B · Figma và PowerPoint** | Bố cục và điều hướng P4, UI kit, wireframe và prototype tương tác P5, viết đoạn giải thích thiết kế kèm hình cho Word, ghép slide và chạy demo. | Bàn giao link chạy, ảnh UI Kit và màn hình đã sửa vào `B/exports/`. Cập nhật `B/TIEN-DO.md` sau từng mốc. |

**Chỉ phụ thuộc nhau ở điểm ghép.** A có thể viết báo cáo với mã frame trước khi nhận hình. B tự chọn bố cục, chữ, màu, component và cách nối theo luồng. Khi cần đổi hành vi, ghi đề xuất vào tiến độ của mình gồm mã frame, hiện trạng, thay đổi và lý do. A cập nhật phiên bản phạm vi sau khi thống nhất. Trong lúc chờ, tiếp tục phần độc lập. Nếu thiếu thời gian, ưu tiên đường chính, nhánh mất GPS, duyệt giá và ảnh dự phòng trước các màn hình khác.

**Cả hai** cùng tổ chức P6, một người điều phối, một người ghi chép. Phân biệt dữ liệu thật, nguồn công khai, tình huống mô phỏng và thiết kế đề xuất. Ghi lại công cụ AI, đầu vào, prompt thực dùng, phần chỉnh sửa và lý do vào cuối đầu việc của mình.

## Quy ước Git · làm đến đâu đẩy đến đó

- Mỗi máy dùng một thư mục làm việc riêng cho nhánh này. Mở Git ở gốc repo. Trước mỗi buổi kiểm tra `git status -sb`. Khi đúng nhánh và sạch, chạy `git pull --ff-only origin uiux/resqroad`, rồi đọc tiến độ người kia. Khi nhận tin có cập nhật, đồng bộ lại trước khi dùng.
- A giữ `docs/uiux/A/`, báo cáo Word, README và PHAM-VI. B giữ `docs/uiux/B/` và Figma. Khi ghép PowerPoint, thống nhất người giữ bản 18 slide trước khi sửa để tránh xung đột tệp. Mỗi người giữ một tệp tiến độ. Mỗi máy chỉ một phiên Codex thực hiện lệnh Git thay đổi trạng thái. Các phiên phụ giao nháp cho phiên đó. Giữ các tệp của học phần khác ở nguyên vị trí.
- **Cứ có phần dùng được, link mới hoặc vướng mắc cần người kia biết thì cập nhật TIEN-DO.md, commit và push ngay.** Ví dụ B vừa nối xong S01–S03 thì ghi link kèm điểm bắt đầu, phần bấm được, phần còn dở. A vừa có story map thì đẩy bản nháp có nhãn. Mỗi mốc tiếp tục làm sau khi đẩy. Ghi trạng thái thật, không đợi xong toàn bộ.

Ví dụ B đẩy cập nhật đầu tiên. Nếu có tệp mới, thêm đúng đường dẫn vào lệnh `git add`. A đổi sang đường dẫn và tiền tố A.

```powershell
git status -sb
git add -- docs/uiux/B/TIEN-DO.md
git diff --cached --stat
git commit -m "uiux(B): cập nhật liên kết Figma và phần đã nối"
git pull --rebase origin uiux/resqroad
git push origin uiux/resqroad
git status -sb
```

Trước khi commit, rà danh sách chờ ghi để bảo đảm chỉ có phần mình làm. Trước khi rebase, cần thư mục sạch. Nếu push bị từ chối vì người kia vừa đẩy, lặp lại hai lệnh pull có rebase và push. Nếu xung đột, xem `git status`, trao đổi với chủ tệp để giữ ý của cả hai rồi mới tiếp tục. Tránh `git add .`, force push, reset hoặc ghi đè phần người kia. Chỉ tính đã chia sẻ khi push thành công.

## Prompt B dán vào Codex sau khi mở đúng nhánh

```text
Tôi là B của nhóm ResQRoad. Đọc docs/uiux/README.md, PHAM-VI.md và hai TIEN-DO.md bên trong docs/uiux. Làm ngay P4–P5 từ S01 đến S04 theo v1, bắt đầu bằng file Figma Design riêng của môn UI/UX, kiểm tra công cụ và quyền thật. Tận dụng ảnh, UI kit và mã nguồn được dẫn trong phạm vi. Dựng wireframe, component rồi hi-fi có tương tác cho luồng chính và các nhánh được giao. Dùng số tiền, trạng thái và mốc tính thời gian nhất quán. Không sửa file Figma IT4490, mã nguồn hay tệp của A.

Nếu chưa thể ghi trên Figma, tạo ngay B/THIET-KE.md bên trong docs/uiux với nội dung từng frame, lớp, component, cách nối và hướng dẫn để tôi dựng tay. Ghi rõ việc nào đã làm được, bước nào cần tôi thao tác. Trong lúc chờ vẫn chuẩn bị khung slide và phần viết thiết kế. Mỗi mốc có link, kết quả dùng được hoặc vướng mắc, cập nhật docs/uiux/B/TIEN-DO.md và commit, đồng bộ, push riêng phần B lên uiux/resqroad theo README. Tiếp tục việc độc lập sau mỗi lần đẩy. Bàn giao link chạy, sơ đồ tương tác, ảnh dự phòng, đoạn giải thích thiết kế cho Word và PowerPoint khi có nội dung A.
```

Nguồn học phần để đối chiếu nếu có thư mục môn học trên máy là *Thực hành UX.docx* mục 1–6, *P4 User Flow IA* slide 20, 43–49, *P5 UI design* slide 21–23, 28–37, 79 và *P6 Evaluation UX UI* slide 28–39. Tóm tắt cần cho B đã nằm trong [phạm vi](PHAM-VI.md).
