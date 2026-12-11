// Dữ liệu minh họa cho môi trường phát triển. Không cập nhật hoặc xóa dữ liệu sẵn có.
import bcrypt from 'bcryptjs';
import { getDb, transaction } from '../src/shared/db.ts';
import { refreshCompanyRating } from '../src/feedback-chat/review.api.ts';

const db = getDb();
const marker = 'user@roadside.test';
const emails = [marker, 'customer@roadside.test', 'admin@roadside.test',
  'company1@roadside.test', 'company2@roadside.test', 'pending@roadside.test', 'rejected@roadside.test'];
const found = emails.filter((email) => db.prepare('SELECT 1 FROM users WHERE email = ?').get(email));
if (found.length) {
  console.error(`Không thêm dữ liệu: email demo đã tồn tại (${found.join(', ')}). Dữ liệu hiện có được giữ nguyên. Dùng DB_PATH khác nếu cần bộ demo mới.`);
  process.exit(1);
}

const password = '123123123';
const hash = bcrypt.hashSync(password, 10);
const now = Date.now();
const at = (minutes: number) => new Date(now + minutes * 60000).toISOString();
const userStmt = db.prepare('INSERT INTO users (email, phone, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)');
const companyStmt = db.prepare(`INSERT INTO rescue_companies
  (user_id, name, phone, address, license_number, license_file_url, station_lat, station_lng, service_radius_km, approval_status, approved_at, reject_reason)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
const svcStmt = db.prepare(`INSERT INTO rescue_services (company_id, service_type_id, name, base_price)
  VALUES (?, (SELECT id FROM service_types WHERE code = ?), ?, ?)`);

transaction(db, () => {
  const user = (email: string, name: string, role: string) => Number(userStmt.run(email, '0912345678', hash, name, role).lastInsertRowid);
  const customer = user(marker, 'Nguyễn An (demo)', 'USER');
  const customer2 = user(emails[1], 'Trần Bình (demo)', 'USER');
  user(emails[2], 'Quản trị viên demo', 'ADMIN');
  const company = (email: string, name: string, status: string, lat: number, lng: number, license: string) => {
    const owner = user(email, name, 'COMPANY');
    const id = Number(companyStmt.run(owner, name, '02412345678', 'Hà Nội (dữ liệu demo)', license,
      '/demo-license.svg', lat, lng, 30, status, status === 'Approved' ? at(-10000) : null,
      status === 'Rejected' ? 'Giấy phép mẫu chưa hợp lệ' : null).lastInsertRowid);
    return { id, owner };
  };
  const a = company(emails[3], 'Cứu hộ Hà Nội Demo', 'Approved', 21.0285, 105.8542, 'DEMO-001');
  const b = company(emails[4], 'Cứu hộ Cầu Giấy Demo', 'Approved', 21.0300, 105.7900, 'DEMO-002');
  company(emails[5], 'Cứu hộ chờ duyệt Demo', 'Pending', 21.03, 105.83, 'DEMO-003');
  company(emails[6], 'Cứu hộ bị từ chối Demo', 'Rejected', 21.04, 105.83, 'DEMO-004');
  const services = [ ['TOWING', 'Kéo / chở xe', 400000, 'ACCIDENT'], ['TIRE', 'Vá / thay lốp', 150000, 'FLAT_TIRE'],
    ['BATTERY', 'Kích bình / thay ắc quy', 250000, 'DEAD_BATTERY'], ['FUEL', 'Tiếp nhiên liệu', 180000, 'OUT_OF_FUEL'],
    ['ON_SITE_REPAIR', 'Sửa chữa tại chỗ', 300000, 'ENGINE_FAILURE'], ['LOCKOUT', 'Mở khóa xe', 200000, 'LOCKOUT'] ] as const;
  const serviceIds: number[] = [];
  for (const c of [a, b]) {
    for (const [code, name, price] of services) {
      const id = Number(svcStmt.run(c.id, code, name, price + (c === b ? 30000 : 0)).lastInsertRowid);
      if (c === a) serviceIds.push(id);
    }
    for (const [kind, plate, status] of [['Xe cứu hộ kéo', c === a ? '29A-DEMO1' : '29A-DEMO2', 'Available'], ['Xe hỗ trợ lưu động', c === a ? '29B-DEMO1' : '29B-DEMO2', 'Busy']]) {
      db.prepare('INSERT INTO rescue_vehicles (company_id, kind, plate_number, status) VALUES (?, ?, ?, ?)').run(c.id, kind, plate, status);
    }
  }
  // Mỗi dòng mô tả một tình huống hợp lệ ngay khi INSERT, không cập nhật bù sau khi tạo.
  const reqStmt = db.prepare(`INSERT INTO rescue_requests (user_id, company_id, service_id, vehicle_type_id, lat, lng, address,
    description, contact_phone, distance_km, estimated_price, status, eta_minutes, cancel_reason, reject_reason,
    created_at, updated_at, accepted_at, started_at, completed_at, cancelled_at, rejected_at,
    quoted_price, quoted_at, approved_by, payment_status)
    VALUES ($user, $company, $service, (SELECT id FROM vehicle_types WHERE code = 'MOTORBIKE'), 21.0285, 105.85, 'Hồ Hoàn Kiếm, Hà Nội',
    $description, '0912345678', 2.5, $price, $status, $eta, $cancelReason, $rejectReason,
    $created, $updated, $accepted, $started, $completed, $cancelled, $rejected,
    $quotedPrice, $quotedAt, $approvedBy, $payment)`);
  const classification = db.prepare(`INSERT INTO incident_classifications
    (request_id, incident_type, urgency, suggested_service_type_id, confidence, source)
    VALUES (?, ?, 'MEDIUM', (SELECT id FROM service_types WHERE code = ?), NULL, 'MANUAL')`);
  const examples = [
    { user: customer, status: 'Pending' },
    { user: customer, status: 'Accepted' },
    { user: customer, status: 'InProgress' },
    { user: customer, status: 'AwaitingPayment', surcharge: 30000, payment: 'Unconfirmed' },
    { user: customer, status: 'Cancelled' },
    { user: customer, status: 'Rejected' },
    { user: customer, status: 'Completed', payment: 'Paid' },
    { user: customer2, status: 'Completed', payment: 'Paid' },
    { user: customer2, status: 'Completed', payment: 'Paid' },
    { user: customer2, status: 'Pending', surcharge: 30000, awaitingApproval: true },
    { user: customer2, status: 'AwaitingPayment', payment: 'Reported' },
  ];
  const ids = examples.map(({ user, status, surcharge = 0, payment, awaitingApproval }, i) => {
    const svc = i % services.length;
    const [code, name, price, incident] = services[svc];
    const accepted = ['Accepted', 'InProgress', 'AwaitingPayment', 'Completed'].includes(status);
    const quoted = accepted || awaitingApproval;
    const created = -1500 + i * 60;
    const id = Number(reqStmt.run({
      user, company: a.id, service: serviceIds[svc], price, status,
      description: `Đơn demo ${i + 1}: xe gặp sự cố cần ${name.toLowerCase()}.`,
      created: at(created), updated: at(created + 100),
      quotedPrice: quoted ? price + surcharge : null, quotedAt: quoted ? at(created + 5) : null, eta: quoted ? 20 : null,
      approvedBy: accepted ? user : null, accepted: accepted ? at(created + 10) : null,
      started: status === 'InProgress' || payment ? at(created + 30) : null,
      completed: status === 'Completed' ? at(created + 60) : null,
      cancelled: status === 'Cancelled' ? at(created + 10) : null, cancelReason: status === 'Cancelled' ? 'Đã tự xử lý' : null,
      rejected: status === 'Rejected' ? at(created + 10) : null, rejectReason: status === 'Rejected' ? 'Đội cứu hộ đang bận' : null,
      payment: payment ?? null,
    }).lastInsertRowid);
    classification.run(id, incident, code);
    return id;
  });
  const review = db.prepare('INSERT INTO reviews (request_id, user_id, company_id, stars, comment, is_hidden) VALUES (?, ?, ?, ?, ?, ?)');
  review.run(ids[6], customer, a.id, 5, 'Đến nhanh, hỗ trợ nhiệt tình.', 0);
  review.run(ids[7], customer2, a.id, 4, 'Dịch vụ tốt, giá rõ ràng.', 0);
  review.run(ids[8], customer2, a.id, 1, 'Đánh giá mẫu đã bị ẩn để kiểm thử.', 1);
  refreshCompanyRating(db, a.id);
  const message = db.prepare('INSERT INTO messages (request_id, sender_user_id, content, created_at) VALUES (?, ?, ?, ?)');
  message.run(ids[1], customer, 'Tôi đang đứng cạnh hồ, xin liên hệ trước khi đến.', at(-20));
  message.run(ids[1], a.owner, 'Đội cứu hộ chuẩn bị đi, dự kiến khoảng 20 phút.', at(-19));
  console.log(`Đã tạo dữ liệu demo. Đơn chờ #${ids[0]}, chờ duyệt giá #${ids[9]}, đơn đang trao đổi #${ids[1]}, chờ thanh toán #${ids[3]}, chờ công ty xác nhận #${ids[10]}.`);
});
console.log(`Mật khẩu chung: ${password}\nTài khoản: ${emails.join(', ')}\nVị trí tìm cứu hộ gợi ý: Hồ Hoàn Kiếm, Hà Nội (21.0285, 105.8542).`);
