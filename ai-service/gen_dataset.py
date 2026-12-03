"""Sinh tập huấn luyện data/dataset.csv (bán tổng hợp): ghép cụm từ viết tay theo mẫu câu, seed cố định nên chạy lại ra đúng file cũ.

Mỗi dòng: text, incident_type (7 nhãn api-contract §4), urgency (LOW/MEDIUM/HIGH).
urgency: mặc định MEDIUM; HIGH nếu triệu chứng nặng / địa điểm nguy hiểm / tình huống gấp; LOW nếu ở chỗ an toàn hoặc
"không vội" và triệu chứng không nặng (xem sample()).
Tập đánh giá data/test_handwritten.csv viết tay riêng, KHÔNG sinh từ file này.
"""
import csv
import random
import unicodedata
from pathlib import Path

LEVELS = ['LOW', 'MEDIUM', 'HIGH']

# Triệu chứng: "!" đầu = tối thiểu HIGH, "~" = tối thiểu MEDIUM; "|m" cuối = chỉ xe máy, "|c" = chỉ ô tô.
SYMPTOMS = {
    'FLAT_TIRE': [
        'bị thủng lốp sau', 'bị xịt lốp trước', 'bị cán đinh, lốp xẹp hết hơi', 'bị nổ lốp', 'bị rách lốp, không đi tiếp được',
        'bị non hơi, bánh xẹp lép', 'bị dăm vào lốp, xì hơi dần', 'bị bể bánh sau, vành chạm đất', 'có lốp bị phù, sợ nổ',
        'bị đâm phải đinh, săm thủng', 'bị xẹp bánh mà không có lốp dự phòng|c', '!vừa nổ lốp, xe lạng tay lái',
        'bị thủng săm, phải dắt bộ|m', 'có lốp mòn bị rách hông', 'cán phải mảnh kính, xịt hết hơi',
    ],
    'DEAD_BATTERY': [
        'bị hết ắc quy, đề không nổ', 'không đề được, bấm đề chỉ nghe tạch tạch', 'để lâu không đi nên hết bình',
        'quên tắt đèn cả đêm, giờ hết điện', 'có bình ắc quy yếu, đèn táp lô mờ|c', 'bấm còi không kêu, đèn không sáng, chắc hết bình',
        'cần câu bình kích nổ', 'bị chai ắc quy, không khởi động được', 'đề không lên, có vẻ hỏng bình điện',
        'bị phồng bình, mất điện hoàn toàn', 'bật chìa lên không có điện gì cả', 'hết bình do mở điều hòa lâu khi tắt máy|c',
        'tắt hết đồng hồ, không đề được', 'mới thay bình mà vẫn sụt điện, không nổ máy', 'cần kích bình',
    ],
    'OUT_OF_FUEL': [
        'bị hết xăng giữa đường', 'hết xăng mà cây xăng gần nhất còn xa', 'có kim xăng về vạch đỏ rồi tắt máy', 'bị hết dầu, dừng hẳn|c',
        'cạn nhiên liệu, không dắt nổi tới trạm xăng', 'quên đổ xăng nên chết máy', 'báo hết xăng từ lâu, giờ không chạy nữa',
        'bị rò bình xăng, chảy hết xăng', 'hết dầu diesel|c', 'cần người mang xăng tới', 'cạn sạch xăng, đề nổ rồi tắt ngay',
        'có đồng hồ nhiên liệu báo trống', 'đi đường dài hết xăng, không có cây xăng nào', 'bị rút trộm xăng, giờ không nổ',
        'cần tiếp nhiên liệu',
    ],
    'ENGINE_FAILURE': [
        'đang chạy thì chết máy, đề lại không nổ', 'có máy kêu to bất thường rồi tắt', '!bốc khói trắng ở nắp capo|c',
        'báo nóng máy, kim nhiệt độ lên đỏ', '!có mùi khét và khói từ động cơ', 'sáng đèn check engine, máy rung mạnh|c',
        'bị rò nhớt nhiều dưới gầm', 'bị đứt dây curoa, máy không chạy', 'bị giật cục, tăng ga không lên',
        'chạy qua chỗ ngập nước thì chết máy', 'bị kẹt hộp số, không vào số được', 'bị sôi nước làm mát, quá nhiệt|c',
        'bị hỏng bugi, nổ được vài giây lại tắt', 'có động cơ yếu hẳn, không leo dốc nổi', 'nổ máy có tiếng gõ lạch cạch, sợ hỏng nặng',
        'bị hỏng bơm xăng, đề máy quay nhưng không nổ',
    ],
    'ACCIDENT': [
        '~bị va chạm với xe khác', '~bị đâm từ phía sau', '~va quẹt với xe máy, móp cửa|c', '~tông vào dải phân cách',
        '!bị lật bên đường', '~đâm vào cột điện, đầu xe bẹp', '~bị trượt ngã, hỏng không đi được|m', '!va chạm liên hoàn, có người bị thương',
        '~bị tai nạn, cần kéo về gara', '!lao xuống rãnh ven đường', '~bị xe tải quệt, vỡ gương và đèn', '~tông đuôi xe phía trước',
        '!va chạm mạnh, túi khí bung|c', '~bị đổ, gãy tay lái|m', '~bị ô tô ép ngã|m',
    ],
    'LOCKOUT': [
        'bị khóa cửa, chìa khóa để quên trong xe|c', 'bị mất chìa khóa', 'bị gãy chìa khóa trong ổ', 'bị kẹt khóa cổ, không mở được|m',
        'có remote hết pin, không mở được cửa|c', 'bị đánh rơi chìa khóa xuống cống', 'bị kẹt ổ khóa, vặn không được',
        '!có trẻ nhỏ bị kẹt bên trong, cửa tự khóa|c', 'để quên chìa trong cốp|c', 'bị kẻ gian phá ổ khóa, không mở được',
        'không nhận chìa smartkey, không mở được', 'không rút được chìa khóa ra', 'mất cả chìa khóa chính lẫn chìa phụ',
        'có chìa khóa bị cong, không cắm vào ổ được', 'quên mã khóa đĩa, không mở được|m',
    ],
    'OTHER': [
        'bị sa lầy, bánh quay tại chỗ', 'bị kẹt bánh trong ổ gà sâu', '!bị mất phanh, phanh không ăn', 'hỏng đèn pha, đi đêm không thấy đường',
        'bị vỡ kính chắn gió|c', 'bị đứt xích, không đi được|m', 'bị tuột xích, không tự lắp lại được|m', 'hỏng còi và xi nhan',
        'hỏng gạt mưa giữa trời mưa|c', 'bị kẹt ở bãi cát, không ra được', 'bị kẹt cửa, không đóng được|c', 'bị đứt dây ga|m',
        'cần hỗ trợ dắt qua đoạn đường ngập', 'bị mắc kẹt ở chỗ ngập, cần kéo ra', 'bị nặng tay lái, đánh lái không nổi|c',
    ],
}

VEHICLES = {
    'm': ['xe máy', 'xe ga', 'xe số', 'xe Vision', 'xe Air Blade', 'xe Wave Alpha', 'chiếc SH'],
    'c': ['ô tô', 'xe con', 'xe 4 chỗ', 'xe 7 chỗ', 'xe bán tải', 'chiếc Vios', 'xe Innova', 'xe tải nhỏ'],
}

CONTEXTS = {
    2: ['trên cao tốc Pháp Vân – Cầu Giẽ', 'giữa cầu Chương Dương', 'trong hầm Kim Liên', 'trên đèo Tam Đảo',
        'giữa ngã tư Sở lúc tan tầm', 'ở làn khẩn cấp cao tốc Long Thành', 'trên cầu vượt Mai Dịch',
        'trên quốc lộ 5 chỗ xe container chạy sát', 'trên đường vành đai 3 trên cao'],
    1: ['trên đường Nguyễn Trãi', 'gần chợ Đồng Xuân', 'trên đường Láng', 'ở đầu ngõ 52 Tô Vĩnh Diện', 'trên phố Huế',
        'gần bến xe Mỹ Đình', 'trên đường Võ Văn Kiệt', 'ở khu công nghiệp Bắc Thăng Long', 'gần trường Đại học Bách khoa',
        'trên quốc lộ 1A đoạn Phủ Lý'],
    0: ['ở trước cửa nhà', 'trong hầm gửi xe chung cư', 'ở bãi đỗ xe siêu thị', 'trong sân cơ quan', 'ở trong ngõ nhà mình',
        'ở bãi xe công ty', 'trong gara nhà', 'ở sân nhà văn hóa'],
}
URGENT_EXTRAS = ['trời tối và mưa to', 'đang chở con nhỏ', 'điện thoại sắp hết pin', 'đường vắng không có ai', 'xe cộ lao qua rất nguy hiểm']
CALM_EXTRAS = ['không vội lắm', 'chiều mới cần dùng xe', 'cứ từ từ cũng được', 'mai mới cần đi']
SUFFIXES = ['', '', 'Cần cứu hộ.', 'Nhờ cứu hộ hỗ trợ.', 'Mong được giúp đỡ.', 'Ai hỗ trợ với ạ.']
URGENT_SUFFIXES = ['Cần hỗ trợ gấp!', 'Làm ơn đến nhanh giúp!']

TEMPLATES = [
    '{V} {S} {C}{E}.',
    '{Cc}, {v} của tôi {S}{E}.',
    'Mình đang {C}, {v} {S}{E}.',
    '{V} {S}. Hiện đang {C}{E}.',
    'Tôi đi {v} {C} thì {S}{E}.',
]
NO_CONTEXT_TEMPLATES = ['{V} {S}{E}.', '{V} của mình {S}{E}.', 'Tôi đi {v} thì {S}{E}.', 'Xe nhà tôi {S}{E}.']


def cap(s: str) -> str:
    return s[:1].upper() + s[1:]


def strip_accents(s: str) -> str:
    s = unicodedata.normalize('NFD', s).replace('đ', 'd').replace('Đ', 'D')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def parse(symptom: str):
    level = 2 if symptom.startswith('!') else 1 if symptom.startswith('~') else 0
    text, _, vclass = symptom.lstrip('!~').partition('|')
    return text, level, vclass or 'mc'


def sample(rng: random.Random, label: str):
    text, level, vclass = parse(rng.choice(SYMPTOMS[label]))
    v = rng.choice(VEHICLES[rng.choice(vclass)])
    ctx_level = rng.choice([None, None, None, 0, 0, 1, 1, 1, 2, 2])  # None = câu không nêu địa điểm
    ctx = rng.choice(CONTEXTS[ctx_level]) if ctx_level is not None else ''
    extra, urgent, calm = '', False, False
    roll = rng.random()
    if roll < 0.12:
        extra, urgent = ', ' + rng.choice(URGENT_EXTRAS), True
    elif roll < 0.45 and ctx_level in (None, 0):
        extra, calm = ', ' + rng.choice(CALM_EXTRAS), True
    # Mặc định MEDIUM; có dấu hiệu nguy hiểm → HIGH; chỗ an toàn / không vội (và triệu chứng không nặng) → LOW.
    if level == 2 or ctx_level == 2 or urgent:
        urgency = 2
    elif level == 0 and (ctx_level == 0 or calm):
        urgency = 0
    else:
        urgency = 1
    template = rng.choice(TEMPLATES if ctx else NO_CONTEXT_TEMPLATES)
    sentence = template.format(V=cap(v), v=v, S=text, C=ctx, Cc=cap(ctx), E=extra)
    suffix = rng.choice(SUFFIXES + (URGENT_SUFFIXES * 2 if urgency == 2 else []))
    sentence = f'{sentence} {suffix}'.strip()
    if rng.random() < 0.15:  # người dùng gõ không dấu
        sentence = strip_accents(sentence)
    return sentence, LEVELS[urgency]


def main(per_label: int = 60):
    rng = random.Random(42)
    rows, seen = [], set()
    for label in SYMPTOMS:
        count = 0
        while count < per_label:
            text, urgency = sample(rng, label)
            if text not in seen:
                seen.add(text)
                rows.append((text, label, urgency))
                count += 1
    out = Path(__file__).parent / 'data' / 'dataset.csv'
    out.parent.mkdir(exist_ok=True)
    with open(out, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['text', 'incident_type', 'urgency'])
        w.writerows(rows)
    print(f'Đã ghi {len(rows)} dòng vào {out}')


if __name__ == '__main__':
    main()
