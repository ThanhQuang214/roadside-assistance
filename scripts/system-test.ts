// Kiểm thử hệ thống (hộp đen, UC01–UC15) trên bản chạy thật: API + dịch vụ AI S1 + bản đồ theo MAPS_PROVIDER.
// Chạy trên CSDL mới chỉ có dữ liệu demo, vì kịch bản tạo đơn, duyệt công ty pending và ẩn đánh giá:
//   DB_PATH=data/system-test.db npm run seed:demo  →  DB_PATH=data/system-test.db npm start  +  python ai-service/serve.py
//   npm run test:system   (API_URL mặc định http://localhost:3000/api)
const API = process.env.API_URL ?? 'http://localhost:3000/api';
const PW = '123123123'; // mật khẩu của scripts/seed-demo.ts
const HK = { lat: 21.0285, lng: 105.8542 }; // Hồ Hoàn Kiếm – vùng phục vụ của công ty demo
const results = [];

async function call(token, method, path, body) {
  const r = await fetch(API + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  return { status: r.status, json };
}
const login = async (who) => (await call(null, 'POST', '/auth/login', { email: `${who}@roadside.test`, password: PW })).json.token;
function tc(id, name, ok, observed) {
  results.push({ id, name, pass: !!ok, observed });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name} — ${observed}`);
}
const err = (r) => `${r.status}${r.json?.error ? ' ' + r.json.error.code + (r.json.error.details?.field ? ' field=' + r.json.error.details.field : '') : ''}`;

// ---------- Xác thực, phân quyền ----------
let r = await call(null, 'POST', '/auth/login', { email: 'user@roadside.test', password: PW });
tc('TC01', 'Đăng nhập đúng tài khoản USER', r.status === 200 && r.json.token && r.json.user.role === 'USER' && !('passwordHash' in r.json.user), `${r.status}, role=${r.json?.user?.role}`);
r = await call(null, 'POST', '/auth/login', { email: 'user@roadside.test', password: 'sai-mat-khau' });
tc('TC02', 'Đăng nhập sai mật khẩu', r.status === 401, err(r));
r = await call(null, 'POST', '/auth/register', { role: 'USER', fullName: 'Trùng Email', phone: '0912345678', email: 'user@roadside.test', password: '12345678' });
tc('TC03', 'Đăng ký với email đã tồn tại', r.status === 409, err(r));
r = await call(null, 'POST', '/auth/register', { role: 'USER', fullName: 'Ngắn', phone: '0912345678', email: 'moi@roadside.test', password: '1234567' });
tc('TC04', 'Đăng ký mật khẩu 7 ký tự (biên dưới 8)', r.status === 400 && r.json.error.details.field === 'password', err(r));

const user = await login('user'), customer = await login('customer'), admin = await login('admin');
const c1 = await login('company1'), c2 = await login('company2'), pending = await login('pending');

r = await call(user, 'GET', '/admin/stats');
tc('TC05', 'USER gọi API quản trị', r.status === 403, err(r));
r = await call(pending, 'GET', '/companies/me/services');
tc('TC06', 'Công ty chưa được duyệt quản lý dịch vụ', r.status === 403 && r.json.error.code === 'COMPANY_NOT_APPROVED', err(r));

// ---------- AI (S1 thật) & ghép nối theo cấu hình bản đồ ----------
r = await call(user, 'POST', '/ai/classify', { description: 'Xe máy bị thủng lốp sau trên cao tốc, trời tối không đi tiếp được' });
tc('TC07', 'AI phân loại mô tả thủng lốp trên cao tốc', r.status === 200 && r.json.incidentType === 'FLAT_TIRE' && r.json.suggestedServiceTypeCode === 'TIRE',
  `${r.status} ${r.json?.incidentType}/${r.json?.urgency}, conf=${r.json?.confidence}, dịch vụ=${r.json?.suggestedServiceTypeCode}`);
const cls = { incidentType: r.json?.incidentType ?? 'FLAT_TIRE', urgency: r.json?.urgency ?? 'HIGH', confidence: r.json?.confidence ?? null, source: 'AI' };
r = await call(user, 'POST', '/ai/classify', { description: 'hỏng xe' });
tc('TC08', 'AI: mô tả 7 ký tự (dưới 10)', r.status === 400 && r.json.error.details.field === 'description', err(r));

r = await call(user, 'GET', `/matching/companies?lat=${HK.lat}&lng=${HK.lng}&serviceTypeCode=TIRE&radiusKm=30&strategy=nearest`);
const items = r.json?.items ?? [];
const sortedByDist = items.every((x, i) => i === 0 || items[i - 1].distanceKm <= x.distanceKm);
tc('TC09', 'Ghép nối "Gần nhất" theo khoảng cách trả về', r.status === 200 && items.length >= 2 && sortedByDist,
  `${items.length} ứng viên: ${items.map((x) => `${x.companyName} ${x.distanceKm} km/${x.etaMinutes}'`).join('; ')}`);
r = await call(user, 'GET', `/matching/companies?lat=${HK.lat}&lng=${HK.lng}&serviceTypeCode=TIRE&radiusKm=30&strategy=rating`);
const ri = r.json?.items ?? [];
tc('TC10', 'Ghép nối "Đánh giá cao nhất"', r.status === 200 && ri.length >= 2 && ri.every((x, i) => i === 0 || (ri[i - 1].rating ?? -1) >= (x.rating ?? -1)),
  ri.map((x) => `${x.companyName} ★${x.rating ?? '–'}`).join('; '));
const r0 = await call(user, 'GET', `/matching/companies?lat=${HK.lat}&lng=${HK.lng}&serviceTypeCode=TIRE&radiusKm=0`);
const r201 = await call(user, 'GET', `/matching/companies?lat=${HK.lat}&lng=${HK.lng}&serviceTypeCode=TIRE&radiusKm=201`);
const r200 = await call(user, 'GET', `/matching/companies?lat=${HK.lat}&lng=${HK.lng}&serviceTypeCode=TIRE&radiusKm=200`);
tc('TC11', 'Bán kính tìm kiếm 0 / 200 / 201 km (biên)', r0.status === 400 && r201.status === 400 && r200.status === 200, `0→${r0.status}, 200→${r200.status}, 201→${r201.status}`);

// ---------- UC03 tạo đơn ----------
const first = (await call(c1, 'GET', '/auth/me')).json;
const second = (await call(c2, 'GET', '/auth/me')).json;
const pick = items.find((x) => x.companyId === first.company.id);
const body = (desc, extra = {}) => ({ companyId: pick.companyId, serviceId: pick.serviceId, vehicleTypeCode: 'MOTORBIKE', lat: HK.lat, lng: HK.lng,
  address: 'Hồ Hoàn Kiếm', description: desc, contactPhone: '0912345678', classification: cls, ...extra });
const r9 = await call(user, 'POST', '/rescue-requests', body('123456789'));
const r10 = await call(user, 'POST', '/rescue-requests', body('Thủng lốp!'));
const r501 = await call(user, 'POST', '/rescue-requests', body('a'.repeat(501)));
tc('TC12', 'Mô tả 9 / 10 / 501 ký tự (biên 10–500)', r9.status === 400 && r10.status === 201 && r501.status === 400, `9→${err(r9)}, 10→${r10.status}, 501→${err(r501)}`);
r = await call(user, 'POST', '/rescue-requests', body('Xe hỏng ở TP.HCM, ngoài vùng phục vụ', { lat: 10.7769, lng: 106.7009 }));
tc('TC13', 'Tạo đơn ngoài bán kính phục vụ của công ty', r.status === 400 && r.json.error.details.field === 'serviceId', err(r));
r = await call(user, 'POST', '/rescue-requests', body('Xe máy thủng lốp sau trên cao tốc, trời tối', { lat: 21.0362, lng: 105.8336, estimatedPrice: 1, distanceKm: 0 })); // cách trạm ~2 km; client gửi giá/khoảng cách giả
const req1 = r.json?.request;
tc('TC14', 'Tạo đơn hợp lệ (server tự tính giá, khoảng cách)', r.status === 201 && req1.status === 'Pending' && req1.estimatedPrice === pick.price && req1.distanceKm > 0,
  `${r.status} #${req1?.id} ${req1?.status}, client gửi giá 1/0 km → server lưu giá ${req1?.estimatedPrice} (niêm yết ${pick.price}), ${req1?.distanceKm} km`);

// ---------- UC09 điều phối theo State Pattern ----------
const owner = c1, other = c2;
r = await call(other, 'GET', `/rescue-requests/${req1.id}`);
tc('TC15', 'Công ty khác xem đơn không được giao (IDOR)', r.status === 404, err(r));
const e0 = await call(owner, 'POST', `/rescue-requests/${req1.id}/quote`, { price: pick.price, etaMinutes: 0 });
const e601 = await call(owner, 'POST', `/rescue-requests/${req1.id}/quote`, { price: pick.price, etaMinutes: 601 });
tc('TC16', 'Báo giá với ETA 0 / 601 phút (biên 1–600)', e0.status === 400 && e601.status === 400, `0→${err(e0)}, 601→${err(e601)}`);
r = await call(owner, 'POST', `/rescue-requests/${req1.id}/complete`, {});
tc('TC17', 'Báo đã xử lý xong khi đơn còn Pending', r.status === 409 && r.json.error.code === 'INVALID_STATE_TRANSITION', err(r));
const price = pick.price + 30000;
const quoted = await call(owner, 'POST', `/rescue-requests/${req1.id}/quote`, { price, etaMinutes: 25 });
const early = await call(owner, 'POST', `/rescue-requests/${req1.id}/start`);
r = await call(user, 'POST', `/rescue-requests/${req1.id}/approve-quote`, { price });
tc('TC18', 'Chờ khách duyệt giá rồi tiếp nhận', quoted.json?.request?.status === 'Pending' && early.status === 409
  && r.json?.request?.status === 'Accepted' && r.json.request.etaMinutes === 25 && r.json.request.quotedPrice === price,
  `trước duyệt → ${early.status}, sau duyệt → ${r.json?.request?.status}, giá ${price}`);
r = await call(user, 'POST', `/rescue-requests/${req1.id}/cancel`, { reason: 'Tự sửa được' });
tc('TC19', 'Người dùng hủy đơn đã Accepted', r.status === 409, err(r));
const st = await call(owner, 'POST', `/rescue-requests/${req1.id}/start`);
const eta = await call(owner, 'PATCH', `/rescue-requests/${req1.id}/eta`, { etaMinutes: 15 });
tc('TC20', 'Bắt đầu xử lý rồi cập nhật ETA', st.json?.request?.status === 'InProgress' && eta.json?.request?.etaMinutes === 15, `${st.json?.request?.status}, ETA mới ${eta.json?.request?.etaMinutes}`);

// ---------- UC07 chat ----------
const m1 = await call(user, 'POST', `/rescue-requests/${req1.id}/messages`, { content: 'Tôi đứng cạnh cây xăng' });
const seen = await call(owner, 'GET', `/rescue-requests/${req1.id}/messages?afterId=0`);
const mEmpty = await call(user, 'POST', `/rescue-requests/${req1.id}/messages`, { content: '   ' });
const mLong = await call(user, 'POST', `/rescue-requests/${req1.id}/messages`, { content: 'x'.repeat(1001) });
tc('TC21', 'Chat: gửi/nhận; nội dung rỗng và 1001 ký tự', m1.status === 201 && seen.json?.items?.some((m) => m.content === 'Tôi đứng cạnh cây xăng') && mEmpty.status === 400 && mLong.status === 400,
  `gửi ${m1.status}, công ty thấy ${seen.json?.items?.length} tin, rỗng→${mEmpty.status}, 1001→${mLong.status}`);

const badPay = await call(owner, 'POST', `/rescue-requests/${req1.id}/complete`, { payment: { amount: price, method: 'CASH' } });
r = await call(owner, 'POST', `/rescue-requests/${req1.id}/complete`, {});
tc('TC22', 'Đã xử lý xong chỉ mở thanh toán, cấm nhập tiền', badPay.status === 400 && r.json?.request?.status === 'AwaitingPayment'
  && r.json.request.paymentStatus === 'Unconfirmed' && r.json.request.completedAt === null,
  `gửi tiền → ${err(badPay)}, xử lý xong → ${r.json?.request?.status}/${r.json?.request?.paymentStatus}`);

const report = await call(user, 'PUT', `/rescue-requests/${req1.id}/payment`);
const earlyReview = await call(user, 'POST', `/rescue-requests/${req1.id}/review`, { stars: 5 });
const chat = await call(user, 'POST', `/rescue-requests/${req1.id}/messages`, { content: 'Nhờ kiểm tra tiền' });
const paid = await call(owner, 'PUT', `/rescue-requests/${req1.id}/payment`);
tc('TC34', 'A2 báo trả vẫn chờ, A3 xác nhận đủ tiền mới hoàn tất',
  report.json?.request?.paymentStatus === 'Reported' && report.json.request.status === 'AwaitingPayment'
  && report.json.request.completedAt === null && earlyReview.status === 409 && chat.status === 201
  && paid.json?.request?.paymentStatus === 'Paid' && paid.json.request.quotedPrice === price
  && paid.json.request.status === 'Completed' && paid.json.request.completedAt && !paid.json.request.reviewed,
  `${report.json?.request?.paymentStatus}, đánh giá sớm → ${earlyReview.status}, chat → ${chat.status}, A3 → ${paid.json?.request?.status}`);
r = await call(user, 'POST', `/rescue-requests/${req1.id}/messages`, { content: 'Cảm ơn' });
tc('TC23', 'Gửi tin nhắn khi đơn đã Hoàn tất', r.status === 409, err(r));

// ---------- UC06 đánh giá ----------
const s6 = await call(user, 'POST', `/rescue-requests/${req1.id}/review`, { stars: 6 });
const s5 = await call(user, 'POST', `/rescue-requests/${req1.id}/review`, { stars: 5, comment: 'Đến nhanh, nhiệt tình' });
const again = await call(user, 'POST', `/rescue-requests/${req1.id}/review`, { stars: 4 });
tc('TC24', 'Đánh giá 6 sao / 5 sao / đánh giá lần 2', s6.status === 400 && s5.status === 201 && again.status === 409, `6→${err(s6)}, 5→${s5.status}, lần 2→${err(again)}`);

// ---------- UC05 hủy & xung đột đồng thời ----------
const req2 = (await call(user, 'POST', '/rescue-requests', body('Hết xăng giữa đường, cần tiếp nhiên liệu'))).json.request;
const cancel = await call(user, 'POST', `/rescue-requests/${req2.id}/cancel`, { reason: 'Đã tìm được cây xăng' });
const late = await call(owner, 'POST', `/rescue-requests/${req2.id}/quote`, { price: pick.price, etaMinutes: 20 });
tc('TC25', 'Hủy đơn Pending, công ty báo giá sau đó', cancel.json?.request?.status === 'Cancelled' && late.status === 409, `hủy→${cancel.json?.request?.status}, báo sau→${err(late)}`);
const req3 = (await call(user, 'POST', '/rescue-requests', body('Ắc quy yếu, đề không nổ ở bãi xe'))).json.request;
await call(owner, 'POST', `/rescue-requests/${req3.id}/quote`, { price: pick.price, etaMinutes: 10 });
const [a, b] = await Promise.all([
  call(user, 'POST', `/rescue-requests/${req3.id}/cancel`, { reason: 'Đổi ý' }),
  call(user, 'POST', `/rescue-requests/${req3.id}/approve-quote`, { price: pick.price }),
]);
const final3 = (await call(user, 'GET', `/rescue-requests/${req3.id}`)).json.request.status;
tc('TC26', 'Hủy và duyệt cùng lúc (xung đột đồng thời)', [a.status, b.status].sort().join(',') === '200,409' && final3 === (a.status === 200 ? 'Cancelled' : 'Accepted'), `hủy→${a.status}, duyệt→${b.status}, trạng thái cuối ${final3}`);

// ---------- UC08 quản lý dịch vụ ----------
const p0 = await call(owner, 'POST', '/companies/me/services', { serviceTypeCode: 'TIRE', name: 'Gói thử giá 0', basePrice: 0 });
const p1 = await call(owner, 'POST', '/companies/me/services', { serviceTypeCode: 'TIRE', name: 'Gói thử 150k', basePrice: 150000 });
tc('TC27', 'Thêm gói dịch vụ giá 0 / 150.000', p0.status === 400 && p1.status === 201, `0→${err(p0)}, 150000→${p1.status}`);
r = await call(owner, 'DELETE', `/companies/me/services/${pick.serviceId}`);
tc('TC28', 'Xóa gói dịch vụ đã có đơn cứu hộ', r.status === 409, err(r));

// ---------- UC10, UC11, UC12 quản trị ----------
const pend = (await call(admin, 'GET', '/admin/companies?approvalStatus=Pending')).json.items[0];
const noReason = await call(admin, 'POST', `/admin/companies/${pend.id}/reject`, { reason: '' });
const appr = await call(admin, 'POST', `/admin/companies/${pend.id}/approve`);
const twice = await call(admin, 'POST', `/admin/companies/${pend.id}/approve`);
tc('TC29', 'Thẩm định: từ chối thiếu lý do, duyệt, duyệt lần 2', noReason.status === 400 && appr.json?.company?.approvalStatus === 'Approved' && twice.status === 409,
  `thiếu lý do→${err(noReason)}, duyệt→${appr.json?.company?.approvalStatus}, lần 2→${err(twice)}`);
r = await call(pending, 'GET', '/companies/me/services');
tc('TC30', 'Công ty vừa được duyệt dùng được chức năng', r.status === 200, `${r.status}`);

const review = s5.json.review;
const before = (await call(user, 'GET', `/companies/${review.company.id}/reviews`)).json;
const hide = await call(admin, 'PATCH', `/admin/reviews/${review.id}`, { isHidden: true });
const after = (await call(user, 'GET', `/companies/${review.company.id}/reviews`)).json;
const visibleAfter = after.items.some((x) => x.id === review.id);
tc('TC31', 'Ẩn đánh giá vi phạm', hide.status === 200 && !visibleAfter, `ẩn→${hide.status}; người dùng còn thấy: ${visibleAfter ? 'có' : 'không'}; số đánh giá công khai ${before.items.length}→${after.items.length}`);

r = await call(admin, 'GET', '/admin/stats');
const s = r.json;
const sum = Object.values(s.requests.byStatus).reduce((x, y) => x + y, 0);
const fin = s.requests.byStatus.Completed + s.requests.byStatus.Cancelled + s.requests.byStatus.Rejected;
tc('TC32', 'Thống kê vận hành', r.status === 200 && sum === s.requests.total && Math.abs(s.requests.completionRate - s.requests.byStatus.Completed / fin) < 1e-9,
  `tổng ${s.requests.total} đơn, hoàn thành ${(s.requests.completionRate * 100).toFixed(1)}%, ★TB ${s.reviews.averageStars?.toFixed(2)}`);

// UC15: đơn demo đã duyệt có phụ phí, khách chưa bấm và chưa đánh giá.
const demo = (await call(user, 'GET', '/rescue-requests?status=AwaitingPayment')).json.items
  .find(x => x.paymentStatus === 'Unconfirmed' && x.quotedPrice !== x.estimatedPrice);
const companyFirst = await call(c1, 'PUT', `/rescue-requests/${demo.id}/payment`);
const checkPaid = await call(user, 'GET', `/rescue-requests/${demo.id}`);
const replay = await call(user, 'PUT', `/rescue-requests/${demo.id}/payment`);
tc('TC35', 'Công ty nhận đủ trước, khách thấy ngay và gửi muộn không ghi lùi',
  companyFirst.json?.request?.paymentStatus === 'Paid' && checkPaid.json?.request?.paymentStatus === 'Paid'
  && replay.json?.request?.paymentStatus === 'Paid' && replay.json.request.quotedPrice === demo.quotedPrice
  && replay.json.request.status === 'Completed' && replay.json.request.completedAt === companyFirst.json.request.completedAt
  && replay.json.request.revision === companyFirst.json.request.revision && !replay.json.request.reviewed,
  `A3 → ${companyFirst.status}, A2 → ${checkPaid.json?.request?.paymentStatus}, gửi lại → ${replay.json?.request?.paymentStatus}`);

const waiting = (await call(customer, 'GET', '/rescue-requests?status=Pending')).json.items.find(x => x.quotedAt);
const decline = await call(customer, 'POST', `/rescue-requests/${waiting.id}/decline-quote`);
const obsolete = await call(customer, 'POST', `/rescue-requests/${waiting.id}/approve-quote`, { price: waiting.quotedPrice });
tc('TC36', 'Từ chối báo giá làm đơn bị hủy, không thể duyệt lại', decline.json?.request?.status === 'Cancelled'
  && decline.json.request.cancelReason === 'Không đồng ý giá' && obsolete.status === 409,
  `${decline.json?.request?.status}, duyệt lại → ${err(obsolete)}`);

// TC36 → S03: tìm lại từ sự cố cũ, chọn công ty demo thứ hai và gửi đơn mới.
const { lat, lng, address, description, contactPhone, classification, vehicleType, service } = waiting;
const options = await call(customer, 'GET', `/matching/companies?lat=${lat}&lng=${lng}&serviceTypeCode=${service.serviceTypeCode}`);
const choice = options.json.items.find(x => x.companyId === second.company.id);
const retry = await call(customer, 'POST', '/rescue-requests', {
  lat, lng, address, description, contactPhone, classification, vehicleTypeCode: vehicleType.code,
  companyId: choice.companyId, serviceId: choice.serviceId,
});
const fresh = retry.json?.request;
const history = await call(customer, 'GET', `/rescue-requests/${waiting.id}`);
tc('TC37', 'Đổi công ty sau khi từ chối giá, giữ đơn cũ và chờ báo giá mới',
  retry.status === 201 && fresh.id !== waiting.id && fresh.status === 'Pending' && fresh.company.id === choice.companyId
  && fresh.estimatedPrice === choice.price && fresh.quotedPrice === null && fresh.approvedBy === null
  && fresh.etaMinutes === null && fresh.paymentStatus === null && history.json.request.status === 'Cancelled'
  && ['lat', 'lng', 'address', 'description', 'contactPhone'].every(key => fresh[key] === waiting[key]),
  `#${waiting.id} → #${fresh?.id} ${fresh?.status}, giá niêm yết ${fresh?.estimatedPrice}`);

const account = second.user;
const path = `/rescue-requests/${fresh.id}`;
const offer = { price: choice.price + 10000, etaMinutes: 20 };
const newQuote = await call(c2, 'POST', path + '/quote', offer);
const lock = await call(admin, 'PATCH', `/admin/users/${account.id}`, { isLocked: true });
const accept = await call(customer, 'POST', path + '/approve-quote', { price: offer.price });
const start = await call(c2, 'POST', path + '/start');
tc('TC38', 'Chặn khóa khi chờ duyệt giá, khách vẫn duyệt và công ty vẫn bắt đầu được',
  newQuote.status === 200 && lock.status === 409 && lock.json.error.code === 'CONFLICT'
  && accept.json?.request?.status === 'Accepted' && start.json?.request?.status === 'InProgress',
  `khóa → ${err(lock)}, duyệt → ${accept.status}, bắt đầu → ${start.json?.request?.status}`);

// Đơn vừa tạo là đơn mở duy nhất của công ty thứ hai, các đơn lịch sử đều đã kết thúc.
const lockCompany = () => call(admin, 'PATCH', `/admin/users/${account.id}`, { isLocked: true });
const finish = await call(c2, 'POST', path + '/complete');
const beforeReport = await lockCompany();
const customerReport = await call(customer, 'PUT', path + '/payment');
const afterReport = await lockCompany();
const confirmed = await call(c2, 'PUT', path + '/payment');
const idle = await lockCompany();
const unlock = await call(admin, 'PATCH', `/admin/users/${account.id}`, { isLocked: false });
tc('TC39', 'Chặn khóa ở cả hai bước chờ thanh toán, cho khóa sau khi nhận đủ tiền',
  finish.json?.request?.status === 'AwaitingPayment' && beforeReport.status === 409
  && customerReport.json?.request?.paymentStatus === 'Reported' && afterReport.status === 409
  && confirmed.json?.request?.status === 'Completed' && idle.json?.user?.isLocked && unlock.json?.user?.isLocked === false,
  `chờ → ${beforeReport.status}, đã báo → ${afterReport.status}, hoàn tất → ${idle.status}, mở khóa → ${unlock.status}`);

const passed = results.filter((x) => x.pass).length;
console.log(`\n${passed}/${results.length} PASS`);
if (passed !== results.length) process.exitCode = 1;
