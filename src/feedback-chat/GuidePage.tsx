// Cẩm nang tự xử lý sự cố cơ bản (M4) – màn hình S05 /guide, không cần đăng nhập. Mở thẳng mục: /guide#FLAT_TIRE (từ S04).
// Nội dung tĩnh; thiết kế: docs/design/M4-tuan3-chat-cam-nang.md.
import { Link, useLocation } from 'react-router';
import { buttonClass, CARD } from '../shared/ui/form.tsx';
import { INCIDENT_LABEL, type IncidentType } from '../matching-ai/incident-types.ts';

const SAFETY = [
  'Bật đèn cảnh báo nguy hiểm, đưa xe sát lề phải hoặc vào làn dừng khẩn cấp.',
  'Đặt biển / tam giác cảnh báo phía sau xe đủ xa để xe phía sau kịp xử lý.',
  'Trên cao tốc: mọi người ra khỏi xe, đứng phía sau dải hộ lan, không đứng giữa xe và dòng xe chạy.',
  'Có cháy, khói hoặc người bị thương: gọi ngay 114 (cứu hỏa), 115 (cấp cứu), 113 (công an).',
];

const GUIDES: [Exclude<IncidentType, 'OTHER'>, string[]][] = [
  ['FLAT_TIRE', [
    'Giữ chặt tay lái, nhả ga giảm tốc từ từ, không phanh gấp.',
    'Không cố chạy tiếp khi lốp đã xẹp – dễ hỏng vành và mất lái.',
    'Ô tô có lốp dự phòng: kéo phanh tay, chèn bánh, nới ốc trước khi kích xe; lắp xong siết ốc theo hình chéo.',
    'Xe máy: dắt xe vào lề, tìm điểm vá lốp gần nhất hoặc gửi yêu cầu dịch vụ "Vá / thay lốp".',
  ]],
  ['DEAD_BATTERY', [
    'Tắt hết đèn, điều hòa, thiết bị cắm sạc rồi mới thử đề lại; mỗi lần đề không quá 10 giây.',
    'Câu bình: kẹp đỏ vào cọc (+) bình hết điện rồi (+) bình tốt; kẹp đen vào (–) bình tốt rồi một điểm kim loại trên khung xe hỏng.',
    'Xe máy số có thể đạp cần khởi động.',
    'Bình phồng, rò dung dịch hoặc có mùi lạ: không câu bình, gửi yêu cầu "Kích bình / thay ắc quy".',
  ]],
  ['OUT_OF_FUEL', [
    'Bật đèn cảnh báo, dắt hoặc đẩy xe vào chỗ an toàn, không đứng giữa đường xin trợ giúp.',
    'Chỉ đựng xăng dầu bằng can chuyên dụng, tuyệt đối không hút thuốc khi tiếp nhiên liệu.',
    'Ô tô máy dầu cạn dầu có thể phải xả gió hệ thống nhiên liệu sau khi đổ – nên nhờ kỹ thuật viên.',
    'Gửi yêu cầu "Tiếp nhiên liệu" và ghi rõ loại nhiên liệu (xăng / dầu) trong mô tả.',
  ]],
  ['ENGINE_FAILURE', [
    'Có khói, mùi khét hoặc lửa: tắt máy, rời xe ngay, đứng xa và gọi 114.',
    'Báo nóng máy: dừng xe, tắt máy; không mở nắp két nước khi máy còn nóng.',
    'Chết máy khi lội nước: không đề nổ lại (dễ thủy kích), đẩy xe ra chỗ cao.',
    'Ghi lại đèn báo trên đồng hồ và tiếng kêu bất thường để mô tả cho kỹ thuật viên.',
  ]],
  ['ACCIDENT', [
    'Kiểm tra người bị thương trước; gọi 115 nếu có người bị thương, 113 để báo công an.',
    'Không di chuyển người bị thương nặng, trừ khi có nguy cơ cháy nổ.',
    'Chụp ảnh vị trí các xe, biển số, hư hỏng trước khi di chuyển xe – đính kèm ảnh vào yêu cầu cứu hộ.',
    'Liên hệ công ty bảo hiểm; gửi yêu cầu "Kéo / chở xe" nếu xe không tự đi được.',
  ]],
  ['LOCKOUT', [
    'Trẻ em hoặc thú cưng bị kẹt trong xe dưới trời nắng: gọi 114 ngay, đừng chờ thợ mở khóa.',
    'Không tự cạy cửa bằng dây thép, thước – dễ hỏng gioăng và hệ thống khóa.',
    'Chìa thông minh hết pin: nhiều xe có chìa cơ giấu trong vỏ remote, hoặc áp remote sát nút khởi động.',
    'Gửi yêu cầu "Mở khóa xe" và chuẩn bị giấy tờ xe để chứng minh chủ sở hữu.',
  ]],
];

export default function GuidePage() {
  const { hash } = useLocation();
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <Link to="/" className="text-body-sm text-primary">← Trang chính</Link>
      <h1 className="text-title">Cẩm nang tự xử lý sự cố</h1>
      <section className={`${CARD} border-danger`} aria-labelledby="safety">
        <h2 id="safety" className="mb-2 text-heading">An toàn trước tiên</h2>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-body-sm">{SAFETY.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      {GUIDES.map(([type, tips]) => (
        <details key={type} id={type} open={hash === `#${type}`} className={`${CARD} group`}>
          <summary className="flex min-h-12 cursor-pointer items-center justify-between text-heading">
            {INCIDENT_LABEL[type]}
            <span aria-hidden className="text-text-sub transition-transform group-open:rotate-180">▾</span>
          </summary>
          <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5 text-body-sm">{tips.map((t) => <li key={t}>{t}</li>)}</ol>
        </details>
      ))}
      <p className="text-caption text-text-sub">Hướng dẫn chỉ mang tính tham khảo. Không chắc chắn an toàn thì đừng tự xử lý – hãy gửi yêu cầu cứu hộ.</p>
      <Link to="/requests/new" className={`${buttonClass('danger', 'xl')} w-full`}>Gọi cứu hộ ngay</Link>
    </main>
  );
}
