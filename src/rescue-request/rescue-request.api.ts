// RescueRequestController – UC03 tạo đơn, UC04 theo dõi, UC05 hủy (M2) – api-contract.md §3.4. Mount tại '/api/rescue-requests'.
// Thao tác phía Công ty (UC09) ở rescue-dispatch.api.ts, mount cùng đường dẫn.
import { Router } from 'express';
import { getDb, transaction } from '../shared/db.ts';
import { HttpError } from '../shared/http.ts';
import { RESCUE_STATUSES, type RescueStatus } from '../shared/state/rescue-request-state.ts';
import { getAuth, requireActiveAccount, requireRole } from '../auth/auth-middleware.ts';
import { haversineKm } from '../shared/strategy/eta-estimator.ts';
import { getEtaEstimator, getRescueRoute } from '../matching-ai/maps-subsystem.ts';
import { SUGGESTED_SERVICE_TYPE } from '../matching-ai/incident-types.ts';
import { check, findRequest, listRequests, requireRequestViewer, transition } from './rescue-store.ts';
import { validateCreateRequest, validateReason } from './rescue-validation.ts';

export const rescueRouter = Router();

const optText = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

// UC03 bước 6–7: tạo đơn Pending gửi tới công ty đã chọn.
rescueRouter.post('/', ...requireRole('USER'), async (req, res) => {
  const b = req.body;
  check(validateCreateRequest(b));
  const db = getDb();
  const vehicleType = db.prepare('SELECT id FROM vehicle_types WHERE code = ?').get(b.vehicleTypeCode) as { id: number } | undefined;
  if (!vehicleType) check({ field: 'vehicleTypeCode', message: 'Loại phương tiện không hợp lệ.' });
  const lookup = db.prepare(`
    SELECT s.base_price AS price, s.service_type_id AS typeId, c.station_lat AS lat, c.station_lng AS lng, c.service_radius_km AS radiusKm
    FROM rescue_services s JOIN rescue_companies c ON c.id = s.company_id
    JOIN users owner ON owner.id = c.user_id AND owner.is_locked = 0
    WHERE s.id = ? AND s.company_id = ? AND s.is_active = 1 AND c.approval_status = 'Approved'`);
  const incident = { lat: Number(b.lat), lng: Number(b.lng) };
  function availableService() {
    const service = lookup.get(Number(b.serviceId), Number(b.companyId)) as
      { price: number; typeId: number; lat: number; lng: number; radiusKm: number } | undefined;
    if (!service) throw new HttpError(400, 'VALIDATION_ERROR', 'Công ty hoặc gói dịch vụ không còn khả dụng, vui lòng chọn lại.', { field: 'serviceId' });
    if (haversineKm(service, incident) > service.radiusKm) {
      check({ field: 'serviceId', message: 'Vị trí sự cố nằm ngoài phạm vi phục vụ của công ty, vui lòng chọn đơn vị khác.' });
    }
    return service;
  }

  const svc = availableService();
  const { distanceKm } = await getEtaEstimator().estimate(svc, incident);
  const c = b.classification;
  const id = transaction(db, () => {
    // Trong lúc chờ bản đồ, tài khoản, vị trí trạm hoặc gói dịch vụ có thể thay đổi.
    requireActiveAccount(getAuth(res).userId, 'USER');
    const current = availableService();
    if (current.lat !== svc.lat || current.lng !== svc.lng || current.price !== svc.price || current.typeId !== svc.typeId) {
      throw new HttpError(409, 'CONFLICT', 'Thông tin dịch vụ đã thay đổi, vui lòng chọn lại.', { field: 'serviceId' });
    }
    const requestId = Number(db.prepare(`INSERT INTO rescue_requests (user_id, company_id, service_id, vehicle_type_id, lat, lng, address,
        description, contact_phone, photo_url, distance_km, estimated_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      getAuth(res).userId, Number(b.companyId), Number(b.serviceId), vehicleType!.id, Number(b.lat), Number(b.lng), optText(b.address),
      b.description.trim(), b.contactPhone.trim(), b.photoUrl ?? null, distanceKm, current.price,
    ).lastInsertRowid);
    db.prepare(`INSERT INTO incident_classifications (request_id, incident_type, urgency, suggested_service_type_id, confidence, source)
      VALUES (?, ?, ?, (SELECT id FROM service_types WHERE code = ?), ?, ?)`)
      .run(requestId, c.incidentType, c.urgency, SUGGESTED_SERVICE_TYPE[c.incidentType as keyof typeof SUGGESTED_SERVICE_TYPE], c.confidence ?? null, c.source);
    return requestId;
  });
  res.status(201).json({ request: findRequest(res, id) });
});

// Danh sách: USER – đơn của mình (S01), COMPANY – đơn giao cho mình (C-02). Mới nhất trước.
rescueRouter.get('/', ...requireRequestViewer, (req, res) => {
  const status = req.query.status;
  if (status !== undefined && !RESCUE_STATUSES.includes(status as RescueStatus)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Trạng thái lọc không hợp lệ.', { field: 'status' });
  }
  res.json({ items: listRequests(res, status as RescueStatus | undefined) });
});

// UC04: client polling 5 giây/lần.
rescueRouter.get('/:id', ...requireRequestViewer, (req, res) => {
  res.json({ request: findRequest(res, Number(req.params.id)) });
});

// Chỉ tải tuyến khi mở bản đồ. Polling chi tiết đơn không mang theo danh sách tọa độ.
rescueRouter.get('/:id/route', ...requireRequestViewer, async (req, res) => {
  const r = findRequest(res, Number(req.params.id));
  const station = { lat: r.company.stationLat, lng: r.company.stationLng };
  const points = r.status === 'InProgress' ? await getRescueRoute(r.id, station, { lat: r.lat, lng: r.lng }) : null;
  res.set('Cache-Control', 'no-store').json({ points });
});

// UC05: chỉ hủy được khi Pending – State Pattern chặn, công ty vừa nhận → 409 (UC05-4.1).
rescueRouter.post('/:id/cancel', ...requireRole('USER'), (req, res) => {
  check(validateReason(req.body?.reason));
  res.json({ request: transition(res, Number(req.params.id), 'cancel', (ctx) => ctx.cancel(req.body.reason.trim())) });
});
