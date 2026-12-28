// npm run seed:demo tạo trọn bộ dữ liệu phát triển cho cả ba vai trò.
import type { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import type { Role } from '../src/auth/auth-validation.ts';
import { refreshCompanyRating } from '../src/feedback-chat/review.api.ts';
import { SUGGESTED_SERVICE_TYPE, type IncidentType } from '../src/matching-ai/incident-types.ts';
import { getDb, transaction } from '../src/shared/db.ts';
import { haversineKm } from '../src/shared/strategy/eta-estimator.ts';

const password = '123123123';
const day = 24 * 60;

export function seed(db: DatabaseSync) {
  const hash = bcrypt.hashSync(password, 10);
  return transaction(db, () => seedDemo(db, hash));
}

function seedDemo(db: DatabaseSync, hash: string) {
  const now = Date.now();
  const at = (minutes: number) => new Date(now + minutes * 60_000).toISOString();
  const accounts: string[] = [];
  const exists = db.prepare('SELECT 1 FROM users WHERE email = ?');
  const insertUser = db.prepare(`INSERT INTO users (email, phone, password_hash, full_name, role, created_at, is_locked)
    VALUES (?, ?, ?, ?, ?, ?, ?)`);
  function account(login: string, role: Role, name: string, phone: string, locked = false) {
    const email = login + '@roadside.test';
    if (exists.get(email)) throw new Error(`Email ${email} đã tồn tại. Không thêm dữ liệu, giữ nguyên bộ hiện có.`);
    const result = insertUser.run(email, phone, hash, name, role, at(-90 * day), Number(locked));
    accounts.push(`${email}  ${name}${locked ? ' (đang khóa)' : ''}`);
    return { id: Number(result.lastInsertRowid), phone };
  }

  const an = account('user', 'USER', 'Nguyễn Minh An', '0900000101');
  const linh = account('customer', 'USER', 'Trần Khánh Linh', '0900000102');
  const phuc = account('driver', 'USER', 'Lê Hữu Phúc', '0900000103');
  account('new', 'USER', 'Đỗ Thanh Hà', '0900000104');
  account('admin', 'ADMIN', 'Vũ Ngọc Mai', '0900000105');

  function company(login: string, name: string, phone: string, address: string, lat: number, lng: number, radius: number,
    status: 'Approved' | 'Pending' | 'Rejected' = 'Approved', locked = false) {
    const owner = account(login, 'COMPANY', name, phone, locked);
    const result = db.prepare(`INSERT INTO rescue_companies
      (user_id, name, phone, address, license_number, license_file_url, station_lat, station_lng,
       service_radius_km, approval_status, approved_at, reject_reason, created_at)
      VALUES (?, ?, ?, ?, ?, '/demo-license.svg', ?, ?, ?, ?, ?, ?, ?)`)
      .run(owner.id, name, phone, address, 'HN-MAU-' + phone.slice(-3), lat, lng, radius, status,
        status === 'Approved' ? at(-80 * day) : null,
        status === 'Rejected' ? 'Ảnh giấy phép bị cắt mất phần số đăng ký. Vui lòng bổ sung bản đầy đủ.' : null,
        at(status === 'Approved' ? -90 * day : -2 * day));
    return { id: Number(result.lastInsertRowid), owner: owner.id, lat, lng };
  }

  const central = company('company1', 'Cứu hộ Tràng Tiền', '0900000201', 'Phan Chu Trinh, Hoàn Kiếm, Hà Nội', 21.0221, 105.8584, 15);
  const west = company('company2', 'Cứu hộ Tây Hà', '0900000202', 'Duy Tân, Cầu Giấy, Hà Nội', 21.0312, 105.7835, 30);
  const mobile = company('company3', 'Trạm Bách Khoa', '0900000203', 'Lê Duẩn, Hai Bà Trưng, Hà Nội', 21.0095, 105.8419, 10);
  const locked = company('locked', 'Cứu hộ Sông Hồng', '0900000204', 'Trần Nhật Duật, Hoàn Kiếm, Hà Nội', 21.039, 105.853, 12, 'Approved', true);
  company('pending', 'Gara Vạn Phúc', '0900000205', 'Tố Hữu, Hà Đông, Hà Nội', 20.986, 105.771, 20, 'Pending');
  company('rejected', 'Trạm Long Biên', '0900000206', 'Nguyễn Văn Cừ, Long Biên, Hà Nội', 21.049, 105.881, 18, 'Rejected');

  type Station = ReturnType<typeof company>;
  function service(station: Station, incident: Exclude<IncidentType, 'OTHER'>, name: string, price: number, description: string, active = true) {
    const code = SUGGESTED_SERVICE_TYPE[incident];
    const result = db.prepare(`INSERT INTO rescue_services
      (company_id, service_type_id, name, base_price, description, is_active, created_at)
      VALUES (?, (SELECT id FROM service_types WHERE code = ?), ?, ?, ?, ?, ?)`)
      .run(station.id, code, name, price, description, Number(active), at(-75 * day));
    return { id: Number(result.lastInsertRowid), station, incident, price };
  }

  // Giá minh họa theo phạm vi từng gói, đơn vị VND. Mọi báo giá riêng đều giữ giá gói lúc đặt.
  const tire = service(central, 'FLAT_TIRE', 'Vá lốp nhanh nội đô', 160_000, 'Gồm phí đến tận nơi, vá một lỗ và kiểm tra áp suất. Chưa gồm thay lốp.');
  const jump = service(central, 'DEAD_BATTERY', 'Kích bình và đo điện áp', 220_000, 'Kích bình 12 V, đo điện áp trước và sau khi khởi động. Không gồm bình mới.');
  const fuel = service(central, 'OUT_OF_FUEL', 'Tiếp xăng tận nơi', 120_000, 'Phí vận chuyển trong 5 km. Tiền xăng theo số lít được cộng vào báo giá.');
  const tow = service(central, 'ACCIDENT', 'Xe sàn chở ô tô • 5 km đầu', 550_000, 'Xe con đến 7 chỗ. Ngoài 5 km tính thêm 20.000 đ/km đến gara.');
  const repair = service(central, 'ENGINE_FAILURE', 'Kiểm tra động cơ tại chỗ', 250_000, 'Kiểm tra nguyên nhân xe chết máy, gồm 30 phút công. Báo riêng vật tư nếu cần.');
  const key = service(central, 'LOCKOUT', 'Mở khóa xe tận nơi', 240_000, 'Hỗ trợ sau khi xác minh chủ xe. Chưa gồm làm chìa mới.');
  service(central, 'ACCIDENT', 'Cẩu xe tải đến 3,5 tấn', 950_000, 'Dừng nhận đơn trong thời gian xe cẩu bảo trì.', false);

  const westTire = service(west, 'FLAT_TIRE', 'Vá lốp tiêu chuẩn', 130_000, 'Vá một điểm thủng trên mặt lốp và bơm hơi. Báo riêng nếu cần thay van.');
  const westTow = service(west, 'ACCIDENT', 'Cẩu kéo về gara • 10 km đầu', 750_000, 'Nhận xe đến 3,5 tấn. Quá 10 km tính thêm 25.000 đ/km.');
  const westJump = service(west, 'DEAD_BATTERY', 'Kích bình lưu động 12 V / 24 V', 260_000, 'Kèm kiểm tra bình và hệ thống sạc cho xe con hoặc xe tải.');
  service(west, 'ENGINE_FAILURE', 'Chẩn đoán lỗi động cơ', 320_000, 'Đọc mã lỗi, kiểm tra sơ bộ và tư vấn phương án sửa. Chưa gồm phụ tùng.');
  service(west, 'LOCKOUT', 'Hỗ trợ mở cửa ô tô', 350_000, 'Kiểm tra giấy tờ xe trước khi mở. Không bao gồm sao chép chìa.');
  service(west, 'OUT_OF_FUEL', 'Tiếp xăng hoặc dầu', 150_000, 'Phí giao trong 10 km, chưa gồm tiền nhiên liệu.');

  const quickTire = service(mobile, 'FLAT_TIRE', 'Vá lốp lưu động', 95_000, 'Vá một điểm thủng nhỏ và bơm hơi. Không áp dụng cho lốp rách thành.');
  const quickJump = service(mobile, 'DEAD_BATTERY', 'Kích bình 12 V', 165_000, 'Một lượt hỗ trợ khởi động. Không bao gồm thay bình.');
  const quickFuel = service(mobile, 'OUT_OF_FUEL', 'Tiếp xăng xe máy • 2 lít', 110_000, 'Đã gồm hai lít xăng và công giao trong bán kính 5 km.');
  service(locked, 'FLAT_TIRE', 'Vá lốp tại chỗ', 85_000, 'Vá một điểm thủng. Chưa gồm thay săm.');

  const vehicle = db.prepare(`INSERT INTO rescue_vehicles (company_id, kind, plate_number, status, created_at) VALUES (?, ?, ?, ?, ?)`);
  for (const [station, kind, plate, status] of [
    [central, 'Xe sàn trượt 2,5 tấn', 'TT-01', 'Available'],
    [central, 'Xe kỹ thuật lưu động', 'TT-02', 'Busy'],
    [central, 'Xe cẩu 3,5 tấn', 'TT-03', 'Maintenance'],
    [west, 'Xe kéo 3,5 tấn', 'TH-01', 'Available'],
    [west, 'Xe dịch vụ ắc quy và lốp', 'TH-02', 'Available'],
    [mobile, 'Xe máy hỗ trợ nội đô', 'BK-01', 'Available'],
    [locked, 'Xe sửa lốp lưu động', 'SH-01', 'Available'],
  ] as const) vehicle.run(station.id, kind, plate, status, at(-75 * day));

  const lake = { lat: 21.0285, lng: 105.8542, address: 'Bờ hồ Hoàn Kiếm, phía đường Đinh Tiên Hoàng' };
  const park = { lat: 21.0134, lng: 105.8456, address: 'Cổng công viên Thống Nhất, đường Trần Nhân Tông' };
  const station = { lat: 21.0249, lng: 105.8412, address: 'Sân ga Hà Nội, lối vào đường Lê Duẩn' };
  const campus = { lat: 21.0052, lng: 105.8432, address: 'Cổng Đại học Bách khoa Hà Nội, đường Giải Phóng' };
  const museum = { lat: 21.0403, lng: 105.7985, address: 'Trước Bảo tàng Dân tộc học, đường Nguyễn Văn Huyên' };
  const market = { lat: 21.0381, lng: 105.8493, address: 'Cổng chính chợ Đồng Xuân' };
  const stadium = { lat: 21.0206, lng: 105.7649, address: 'Bãi đỗ xe sân vận động Mỹ Đình, đường Lê Đức Thọ' };

  type Order = {
    user: typeof an; service: ReturnType<typeof service>; vehicle: 'CAR' | 'MOTORBIKE' | 'TRUCK';
    place: typeof lake; description: string; age: number;
    confidence?: number; extra?: number; eta?: number;
    review?: [stars: number, comment: string, hidden?: boolean];
    chat?: [from: 'user' | 'company', minute: number, content: string][];
  } & (
    | { status: 'Pending' | 'Accepted' | 'InProgress' | 'Completed' }
    | { status: 'AwaitingPayment'; payment: 'Unconfirmed' | 'Reported' }
    | { status: 'Rejected' | 'Cancelled'; reason: string }
  );

  const insertOrder = db.prepare(`INSERT INTO rescue_requests
    (user_id, company_id, service_id, vehicle_type_id, lat, lng, address, description, contact_phone,
     distance_km, estimated_price, status, revision, created_at, updated_at, quoted_price, quoted_at,
     eta_minutes, approved_by, accepted_at, started_at, payment_status, completed_at,
     cancelled_at, cancel_reason, rejected_at, reject_reason)
    VALUES ($user, $company, $service, (SELECT id FROM vehicle_types WHERE code = $vehicle),
     $lat, $lng, $address, $description, $phone, $distance, $price, $status, $revision, $created, $updated,
     $quote, $quoted, $eta, $approver, $accepted, $started, $payment, $completed,
     $cancelled, $cancelReason, $rejected, $rejectReason)`);
  const classify = db.prepare(`INSERT INTO incident_classifications
    (request_id, incident_type, urgency, suggested_service_type_id, confidence, source)
    SELECT ?, ?, 'MEDIUM', service_type_id, ?, ? FROM rescue_services WHERE id = ?`);
  const review = db.prepare(`INSERT INTO reviews (request_id, user_id, company_id, stars, comment, is_hidden, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const message = db.prepare('INSERT INTO messages (request_id, sender_user_id, content, created_at) VALUES (?, ?, ?, ?)');

  function order(o: Order) {
    const { user, service: s, place, status } = o;
    const time = (minute: number) => at(minute - o.age);
    const payment = status === 'Completed' ? 'Paid' : status === 'AwaitingPayment' ? o.payment : null;
    const started = status === 'InProgress' || payment !== null;
    const accepted = status === 'Accepted' || started;
    const quoted = accepted || o.eta !== undefined;
    const cancelled = status === 'Cancelled';
    const rejected = status === 'Rejected';
    // Số phút kể từ lúc gửi đơn đến lần cập nhật cuối và số lần chuyển trạng thái.
    const [minute, revision] = {
      Pending: quoted ? [3, 1] : [0, 0], Accepted: [5, 2], InProgress: [7, 3],
      AwaitingPayment: payment === 'Reported' ? [48, 5] : [45, 4], Completed: [55, 5],
      Cancelled: [8, quoted ? 2 : 1], Rejected: [8, quoted ? 2 : 1],
    }[status];
    const id = Number(insertOrder.run({
      user: user.id, company: s.station.id, service: s.id, vehicle: o.vehicle, phone: user.phone,
      ...place, description: o.description, distance: Number((haversineKm(s.station, place) * 1.3).toFixed(1)),
      price: s.price, status, revision, created: time(0), updated: time(minute),
      quote: quoted ? s.price + (o.extra ?? 0) : null, quoted: quoted ? time(3) : null,
      eta: quoted ? o.eta ?? 20 : null, approver: accepted ? user.id : null, accepted: accepted ? time(5) : null,
      started: started ? time(7) : null, payment, completed: status === 'Completed' ? time(55) : null,
      cancelled: cancelled ? time(8) : null, cancelReason: cancelled ? o.reason : null,
      rejected: rejected ? time(8) : null, rejectReason: rejected ? o.reason : null,
    }).lastInsertRowid);
    classify.run(id, s.incident, o.confidence ?? null, o.confidence === undefined ? 'MANUAL' : 'AI', s.id);
    if (o.review) {
      const [stars, comment, hidden = false] = o.review;
      review.run(id, user.id, s.station.id, stars, comment, Number(hidden), time(70));
    }
    for (const [from, offset, content] of o.chat ?? []) {
      message.run(id, from === 'company' ? s.station.owner : user.id, content, time(offset));
    }
    return '#' + id;
  }

  // Lịch sử bốn tuần. Chỉ các đánh giá công khai mới tính vào điểm xếp hạng.
  order({ user: phuc, service: westTow, vehicle: 'TRUCK', place: stadium, age: 28 * day, status: 'Completed',
    description: 'Xe tải nhẹ va chạm ở bãi đỗ, cần kéo về xưởng bên đường Phạm Hùng.',
    review: [5, 'Đội kéo xe hỏi kỹ tải trọng và đưa xe về đúng xưởng đã hẹn.'] });
  order({ user: linh, service: quickJump, vehicle: 'CAR', place: park, age: 25 * day, status: 'Completed',
    description: 'Để quên đèn qua đêm, ắc quy yếu nên xe không khởi động được.',
    review: [5, 'Có mặt sau mười lăm phút, xe nổ máy ngay.'] });
  order({ user: an, service: tow, vehicle: 'CAR', place: market, age: 22 * day, status: 'Completed', extra: 60_000,
    description: 'Xe vừa va chạm, bánh trước bị kẹt, cần xe chở về gara.', confidence: 0.892,
    review: [4, 'Xe sàn đến hơi muộn, có báo trước chi phí chở thêm 3 km.'] });
  order({ user: phuc, service: westJump, vehicle: 'TRUCK', place: museum, age: 19 * day, status: 'Completed',
    description: 'Xe tải không đề được, cần kích điện bình 24 V.',
    review: [5, 'Thợ mang đúng bộ kích 24 V và kiểm tra cả hệ thống sạc.'] });
  order({ user: linh, service: key, vehicle: 'CAR', place: station, age: 16 * day, status: 'Completed',
    description: 'Tôi để quên chìa khóa trong ô tô, xe đang ở bãi đỗ trước ga.',
    review: [1, 'Nhận quảng cáo phụ tùng giá rẻ, liên hệ để đặt hàng ngay!', true] });
  order({ user: phuc, service: quickFuel, vehicle: 'MOTORBIKE', place: park, age: 14 * day, status: 'Completed',
    description: 'Xe máy hết xăng, tôi đang đứng bên cổng công viên.', confidence: 0.945,
    review: [4, 'Đúng hai lít như mô tả. Lúc đầu nhân viên tìm nhầm cổng.'] });
  order({ user: linh, service: westTire, vehicle: 'CAR', place: stadium, age: 11 * day, status: 'Completed',
    description: 'Lốp trước bên phải bị dính đinh, xe đang đỗ bên đường Lê Đức Thọ.',
    review: [5, 'Đã vá lốp và kiểm tra áp suất cả bốn bánh trước khi bàn giao.'] });
  order({ user: phuc, service: tire, vehicle: 'MOTORBIKE', place: market, age: 9 * day, status: 'Completed',
    description: 'Bánh sau xe máy bị non hơi liên tục, nghi thủng săm.',
    review: [4, 'Tìm đúng chỗ thủng, chi phí khớp báo giá.'] });
  order({ user: linh, service: quickTire, vehicle: 'MOTORBIKE', place: campus, age: 7 * day, status: 'Completed',
    description: 'Xe tay ga cán phải vít, lốp sau xuống hơi rất nhanh.',
    review: [5, 'Đến tận cổng trường, vá nhanh và không phát sinh thêm phí.'] });
  order({ user: phuc, service: repair, vehicle: 'CAR', place: park, age: 5 * day, status: 'Cancelled',
    description: 'Xe đột ngột chết máy sau khi dừng đèn đỏ.', reason: 'Xe đã khởi động lại, tôi không cần hỗ trợ nữa.' });
  const retry = order({ user: an, service: tire, vehicle: 'MOTORBIKE', place: lake, age: 3 * day, status: 'Cancelled',
    description: 'Lốp sau bị thủng, xe đang ở sát vỉa hè phía bờ hồ.', eta: 25, extra: 40_000, reason: 'Không đồng ý giá' });
  order({ user: linh, service: tow, vehicle: 'CAR', place: station, age: 2 * day, status: 'Rejected',
    description: 'Xe bị va quệt, cần xe sàn đưa về gara gần nhất.', eta: 30,
    reason: 'Xe sàn gặp trục trặc trên đường đi. Xin rút báo giá để chị tìm đội khác.' });
  const rate = order({ user: an, service: repair, vehicle: 'CAR', place: campus, age: day, status: 'Completed',
    description: 'Đèn báo lỗi động cơ sáng và xe rung mạnh khi khởi động.' });

  // Đơn đang mở hiện đầu danh sách S01 và C-02. Kết quả AI mẫu lấy từ S1, không gọi mạng khi seed.
  const reported = order({ user: linh, service: key, vehicle: 'CAR', place: park, age: 54, status: 'AwaitingPayment',
    payment: 'Reported', description: 'Xe đã khóa cửa, chìa và túi xách của tôi vẫn còn trên ghế trước.',
    chat: [['user', 49, 'Mình vừa chuyển khoản, anh kiểm tra giúp nhé.']] });
  const unpaid = order({ user: an, service: fuel, vehicle: 'MOTORBIKE', place: station, age: 47, status: 'AwaitingPayment',
    payment: 'Unconfirmed', extra: 50_000, eta: 15, description: 'Xe máy hết xăng ở sân ga, nhờ mang giúp hai lít.',
    chat: [['company', 2, 'Công giao 120.000 đ, hai lít xăng 50.000 đ. Tổng cộng 170.000 đ nhé.'], ['user', 4, 'Vâng, em chờ ở cổng chính.']] });
  const enRoute = order({ user: phuc, service: jump, vehicle: 'CAR', place: station, age: 14, status: 'InProgress',
    description: 'Ô tô hết ắc quy, bật chìa khóa nhưng không đề được.', confidence: 0.852, eta: 18,
    chat: [['user', 6, 'Xe màu trắng ở dãy đỗ bên phải lối vào.'], ['company', 9, 'Tôi đã lên đường, sẽ gọi anh khi tới cổng.']] });
  const ready = order({ user: an, service: repair, vehicle: 'MOTORBIKE', place: market, age: 6, status: 'Accepted',
    description: 'Xe máy đang chạy thì chết máy, đề lại nhiều lần nhưng không nổ.', eta: 22,
    chat: [['user', 1, 'Tôi đang ở phía cổng chợ, cạnh điểm đón taxi.'], ['company', 4, 'Đội kỹ thuật sẽ gọi khi tới nơi.']] });
  const approve = order({ user: linh, service: tow, vehicle: 'CAR', place: lake, age: 5, status: 'Pending', eta: 25, extra: 60_000,
    description: 'Ô tô va chạm, không đánh lái được. Cần chở về gara cách đây 8 km.',
    chat: [['company', 2, 'Gói gồm 5 km đầu. Thêm 3 km × 20.000 đ, tổng giá là 610.000 đ.']] });
  const quote = order({ user: an, service: tire, vehicle: 'MOTORBIKE', place: lake, age: 2, status: 'Pending',
    description: 'Xe máy bị thủng lốp sau, tôi đã dắt xe vào sát vỉa hè.', confidence: 0.966 });

  for (const c of [central, west, mobile]) refreshCompanyRating(db, c.id);
  return [
    `Đã tạo bộ demo. Mật khẩu chung: ${password}`, ...accounts,
    'Hồ Hoàn Kiếm (21.0285, 105.8542) • Vá / thay lốp • Thử cả ba cách xếp hạng.',
    `company1 • Báo giá ${quote} · Khách duyệt ${approve} · Bắt đầu ${ready} · Đang hỗ trợ ${enRoute}`,
    `user • Báo trả ${unpaid} · Viết đánh giá ${rate} · Tìm đơn vị khác ${retry}`,
    `customer • Duyệt hoặc từ chối ${approve} · Đã báo trả ${reported}`,
    'admin • Thử khóa company1 khi còn đơn và company2 khi nhàn rỗi.',
  ].join('\n');
}

if (import.meta.main) {
  const db = getDb();
  try {
    console.log(seed(db));
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  } finally {
    db.close();
  }
}
