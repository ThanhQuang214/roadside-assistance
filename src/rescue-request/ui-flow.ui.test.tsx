import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CreateRequestPage from './CreateRequestPage.tsx';
import DispatchPage from './DispatchPage.tsx';
import RescueHomePage from './RescueHomePage.tsx';
import TrackRequestPage from './TrackRequestPage.tsx';
import type { PaymentRequest, RescueRequest } from './rescue-store.ts';

const mocks = vi.hoisted(() => ({ apiFetch: vi.fn() }));

vi.mock('../auth/session.tsx', () => ({
  apiFetch: mocks.apiFetch,
  useAuth: () => ({ user: { id: 1, fullName: 'Nguyễn Văn An', phone: '0912345678', role: 'USER' } }),
}));

vi.mock('../shared/ui/map.tsx', () => ({
  LocationPicker: ({ onChange, error }: { onChange: (p: { lat: number; lng: number }) => void; error?: string }) => (
    <div>
      <button type="button" onClick={() => onChange({ lat: 21.0285, lng: 105.8542 })}>Chọn vị trí GPS</button>
      <button type="button" onClick={() => onChange({ lat: 21.03, lng: 105.85 })}>Chọn vị trí khác</button>
      {error && <span>{error}</span>}
    </div>
  ),
  MarkersMap: () => <div aria-label="Bản đồ vị trí" />,
}));

const request = {
  id: 12,
  status: 'Pending',
  createdAt: '2026-11-27T02:00:00.000Z',
  updatedAt: '2026-11-27T02:00:00.000Z',
  acceptedAt: null,
  startedAt: null,
  etaUpdatedAt: null,
  etaProgress: 0,
  completedAt: null,
  cancelledAt: null,
  rejectedAt: null,
  lat: 21.0285,
  lng: 105.8542,
  address: 'Hồ Gươm',
  description: 'Xe máy bị thủng lốp sau, không thể tiếp tục di chuyển.',
  contactPhone: '0912345678',
  photoUrl: null,
  vehicleType: { code: 'MOTORBIKE', name: 'Xe máy' },
  service: { id: 3, name: 'Vá lốp', serviceTypeCode: 'TIRE' },
  company: { id: 2, name: 'Cứu hộ Hà Nội', phone: '0241234567', stationLat: 21.03, stationLng: 105.85 },
  user: { id: 1, fullName: 'Nguyễn Văn An' },
  distanceKm: 1.3,
  estimatedPrice: 150000,
  etaMinutes: null,
  cancelReason: null,
  rejectReason: null,
  classification: null,
  paymentStatus: null, quotedPrice: null, quotedAt: null, approvedBy: null, revision: 0,
  reviewed: false,
} satisfies RescueRequest;

beforeEach(() => { mocks.apiFetch.mockReset(); });

describe('ghép nối UI tuần 2', () => {
  it('UC03: bỏ gợi ý và công ty cũ khi phân tích lại bị lỗi', async () => {
    const classify = vi.fn()
      .mockResolvedValueOnce({ incidentType: 'FLAT_TIRE', urgency: 'MEDIUM', suggestedServiceTypeCode: 'TIRE' })
      .mockRejectedValueOnce(new Error('AI không khả dụng'));
    mocks.apiFetch.mockImplementation(async (path: string) => {
      if (path === '/ai/classify') return classify();
      if (path === '/catalog/service-types') return { items: [{ id: 2, code: 'TIRE', name: 'Vá lốp' }] };
      if (path.startsWith('/matching/')) return { items: [{
        companyId: 1, serviceId: 2, companyName: 'Trạm A', serviceName: 'Vá lốp', price: 150000, rating: null,
      }] };
      return { items: [] };
    });
    const user = userEvent.setup();
    render(<MemoryRouter><CreateRequestPage /></MemoryRouter>);
    await user.click(screen.getByText('Chọn vị trí GPS'));
    await user.type(screen.getByLabelText('Mô tả sự cố'), 'Xe máy bị thủng lốp');
    await user.click(screen.getByText('Phân tích & Tìm cứu hộ'));
    await user.click(await screen.findByRole('radio', { name: /Trạm A/ }));
    await user.click(screen.getByText(/Sửa thông tin sự cố/));
    await user.clear(screen.getByLabelText('Mô tả sự cố'));
    await user.type(screen.getByLabelText('Mô tả sự cố'), 'Xe máy đã hết xăng');
    await user.click(screen.getByText('Phân tích & Tìm cứu hộ'));
    expect(await screen.findByText(/Chưa phân tích tự động/)).toBeTruthy();
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('');
    expect(screen.queryByText('Trạm A')).toBeNull();
    expect((screen.getByText('Gửi yêu cầu cứu hộ') as HTMLButtonElement).disabled).toBe(true);
  });

  it('địa chỉ tự điền theo vị trí, giữ nội dung tự nhập khi đổi vị trí', async () => {
    mocks.apiFetch.mockImplementation((path: string) => {
      if (path.startsWith('/catalog/')) return Promise.resolve({ items: [] });
      if (path.startsWith('/location/address')) return Promise.resolve({ address: 'Hồ Hoàn Kiếm, Hà Nội' });
      return Promise.reject(new Error('API không mong đợi'));
    });
    const user = userEvent.setup();
    render(<MemoryRouter><CreateRequestPage /></MemoryRouter>);
    await user.click(screen.getByRole('button', { name: 'Chọn vị trí GPS' }));
    const field = screen.getByRole('textbox', { name: 'Địa chỉ / mốc gần nhất (không bắt buộc)' }) as HTMLInputElement;
    await waitFor(() => expect(field.value).toBe('Hồ Hoàn Kiếm, Hà Nội'), { timeout: 3000 });
    await user.clear(field);
    await user.type(field, 'Cạnh cây xăng');
    await user.click(screen.getByRole('button', { name: 'Chọn vị trí khác' }));
    expect(field.value).toBe('Cạnh cây xăng');
    expect(screen.getByText(/được giữ nguyên/)).toBeTruthy();
  });

  it('không ghi đè địa chỉ người dùng nhập trong lúc đang tra cứu', async () => {
    let resolveAddress!: (result: { address: string }) => void;
    mocks.apiFetch.mockImplementation((path: string) => {
      if (path.startsWith('/catalog/')) return Promise.resolve({ items: [] });
      if (path.startsWith('/location/address')) return new Promise((resolve) => { resolveAddress = resolve; });
      return Promise.reject(new Error('API không mong đợi'));
    });
    const user = userEvent.setup();
    render(<MemoryRouter><CreateRequestPage /></MemoryRouter>);
    await user.click(screen.getByRole('button', { name: 'Chọn vị trí GPS' }));
    await waitFor(() => expect(resolveAddress).toBeDefined(), { timeout: 3000 });
    const field = screen.getByRole('textbox', { name: 'Địa chỉ / mốc gần nhất (không bắt buộc)' }) as HTMLInputElement;
    await user.type(field, 'Mốc của tôi');
    resolveAddress({ address: 'Địa chỉ tự động' });
    await waitFor(() => expect(field.value).toBe('Mốc của tôi'));
  });
  it('Home cho thử lại sau lỗi tải và xóa banner khi thành công', async () => {
    mocks.apiFetch
      .mockRejectedValueOnce(new Error('Không thể kết nối máy chủ, vui lòng thử lại.'))
      .mockResolvedValueOnce({ items: [] });
    const user = userEvent.setup();

    render(<MemoryRouter><RescueHomePage /></MemoryRouter>);
    await user.click(await screen.findByRole('button', { name: 'Thử lại' }));

    expect(await screen.findByText('Chưa có yêu cầu nào đã kết thúc.')).toBeTruthy();
    expect(screen.queryByText('Không thể kết nối máy chủ, vui lòng thử lại.')).toBeNull();
  });

  it('màn theo dõi cho thử lại mà không làm mất route requestId', async () => {
    mocks.apiFetch
      .mockRejectedValueOnce(new Error('Mạng không ổn định.'))
      .mockImplementation((path: string) => Promise.resolve(path.includes('/messages') ? { items: [] } : { request }));
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/requests/12']}>
        <Routes><Route path="/requests/:id" element={<TrackRequestPage />} /></Routes>
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole('button', { name: 'Thử lại' }));

    expect(await screen.findByRole('heading', { name: 'Yêu cầu #12' })).toBeTruthy();
    expect(mocks.apiFetch).toHaveBeenNthCalledWith(2, '/rescue-requests/12');
  });

  it('màn tạo yêu cầu báo lỗi danh mục và tải lại được', async () => {
    mocks.apiFetch.mockImplementation((path: string) => {
      const vehicleCalls = mocks.apiFetch.mock.calls.filter(([p]) => p === '/catalog/vehicle-types').length;
      if (path === '/catalog/vehicle-types' && vehicleCalls === 1) return Promise.reject(new Error('Không tải được danh mục.'));
      if (path === '/catalog/vehicle-types') return Promise.resolve({ items: [{ id: 1, code: 'MOTORBIKE', name: 'Xe máy' }] });
      if (path === '/catalog/service-types') return Promise.resolve({ items: [{ id: 2, code: 'TIRE', name: 'Vá lốp' }] });
      return Promise.reject(new Error(`API ngoài dự kiến: ${path}`));
    });
    const user = userEvent.setup();

    render(<MemoryRouter><CreateRequestPage /></MemoryRouter>);
    await user.click(await screen.findByRole('button', { name: 'Thử lại' }));

    expect(await screen.findByText('Xe máy')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Phân tích & Tìm cứu hộ' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('giữ modal và dữ liệu từ chối khi lỗi mạng để công ty gửi lại', async () => {
    mocks.apiFetch.mockImplementation((path: string) => {
      if (path === '/rescue-requests') return Promise.resolve({ items: [request] });
      if (path === '/rescue-requests/12') return Promise.resolve({ request });
      if (path.startsWith('/rescue-requests/12/messages')) return Promise.resolve({ items: [] });
      if (path === '/rescue-requests/12/reject') {
        return Promise.reject(Object.assign(new Error('Không thể kết nối máy chủ, vui lòng thử lại.'), { status: 0 }));
      }
      return Promise.reject(new Error(`API ngoài dự kiến: ${path}`));
    });
    const user = userEvent.setup();

    render(<MemoryRouter><DispatchPage /></MemoryRouter>);
    await user.click(await screen.findByRole('button', { name: '#12' }));
    await user.click(screen.getByRole('button', { name: 'Từ chối đơn' }));
    await user.click(screen.getByRole('button', { name: 'Hết xe / thiết bị phù hợp' }));
    await user.click(screen.getByRole('button', { name: 'Xác nhận từ chối' }));

    const dialog = screen.getByRole('dialog');
    expect(await within(dialog).findByText('Không thể kết nối máy chủ, vui lòng thử lại.')).toBeTruthy();
    expect((within(dialog).getByRole('textbox', { name: 'Lý do từ chối' }) as HTMLTextAreaElement).value)
      .toBe('Hết xe / thiết bị phù hợp');
    await waitFor(() => expect(mocks.apiFetch).toHaveBeenCalledWith('/rescue-requests/12/reject', expect.anything()));
  });
});

describe('Báo giá và xác nhận sau cứu hộ', () => {
  const quoted = { ...request, quotedAt: request.createdAt, quotedPrice: 180000, etaMinutes: 25, revision: 1 } satisfies RescueRequest;
  const waiting = {
    ...quoted, status: 'AwaitingPayment', acceptedAt: request.createdAt, startedAt: request.updatedAt,
    approvedBy: request.user.id, paymentStatus: 'Unconfirmed', revision: 4,
  } satisfies PaymentRequest;
  const completed = {
    ...waiting, status: 'Completed', completedAt: request.updatedAt, paymentStatus: 'Paid', revision: 6,
  } satisfies PaymentRequest;
  const button = (name: string) => screen.getByRole('button', { name });
  const track = () => render(
    <MemoryRouter initialEntries={['/requests/12']}>
      <Routes><Route path="/requests/:id" element={<TrackRequestPage />} /></Routes>
    </MemoryRouter>,
  );
  afterEach(() => { vi.restoreAllMocks(); });

  it('C-02 gửi tổng giá kèm ETA, chỉ được rút báo giá khi đang chờ', async () => {
    let current: RescueRequest = request;
    mocks.apiFetch.mockImplementation(async (path, init) => {
      if (path.includes('/messages')) return { items: [] };
      if (path === '/rescue-requests') return { items: [current] };
      if (path.endsWith('/quote')) {
        expect(JSON.parse(init.body)).toEqual({ price: 180000, etaMinutes: 25 });
        current = quoted;
      }
      if (path.endsWith('/reject')) {
        expect(JSON.parse(init.body)).toEqual({ reason: 'Hết xe' });
        current = { ...quoted, revision: 2, status: 'Rejected', rejectReason: 'Hết xe' };
      }
      return { request: current };
    });
    const u = userEvent.setup();
    render(<MemoryRouter><DispatchPage /></MemoryRouter>);
    await u.click(await screen.findByText('#12'));
    const price = screen.getByLabelText('Tổng giá cứu hộ (VND)');
    await u.clear(price);
    await u.type(price, '180000');
    await u.type(screen.getByLabelText('Thời gian dự kiến đến (phút)'), '25');
    await u.click(button('Gửi báo giá'));
    expect(screen.queryByText('Bắt đầu xử lý')).toBeNull();
    expect(screen.queryByText('Gửi báo giá')).toBeNull();
    await u.click(button('Rút báo giá'));
    await u.type(screen.getByLabelText('Lý do rút báo giá'), 'Hết xe');
    await u.click(button('Xác nhận rút'));
    expect(await screen.findByText('Hết xe')).toBeTruthy();
  });

  it.each([true, false])('S04 duyệt đúng tổng giá hoặc từ chối để tìm đơn vị khác (duyệt = %s)', async approve => {
    mocks.apiFetch.mockImplementation(async (path, init) => {
      if (path.includes('/messages')) return { items: [] };
      if (init) {
        expect(path).toBe('/rescue-requests/12/' + (approve ? 'approve-quote' : 'decline-quote'));
        if (approve) expect(JSON.parse(init.body)).toEqual({ price: 180000 });
        return { request: approve
          ? { ...quoted, revision: 2, status: 'Accepted', approvedBy: 1, acceptedAt: request.createdAt }
          : { ...quoted, revision: 2, status: 'Cancelled', cancelReason: 'Không đồng ý giá' } };
      }
      return { request: quoted };
    });
    const u = userEvent.setup();
    track();
    expect(await screen.findByText('Chờ khách duyệt giá')).toBeTruthy();
    await u.click(button(approve ? 'Duyệt giá' : 'Từ chối giá'));
    await u.click(button(approve ? 'Đồng ý giá' : 'Từ chối và hủy đơn'));
    expect(await screen.findByText(approve ? 'Đã tiếp nhận' : 'Tìm đơn vị cứu hộ khác')).toBeTruthy();
  });

  it.each(['Cancelled', 'Rejected'])('S04 → S03 từ %s giữ sự cố, chỉ gửi sau khi chọn lại công ty', async status => {
    const old = {
      ...quoted, status, address: 'Đối diện cổng số 3', contactPhone: '0987654321', photoUrl: '/api/uploads/old.jpg',
      vehicleType: { code: 'CAR', name: 'Ô tô' }, description: 'Ô tô bị thủng lốp trước',
    };
    const send = vi.fn();
    mocks.apiFetch.mockImplementation(async (path, init) => {
      if (path.includes('/messages')) return { items: [] };
      if (path === '/rescue-requests/12') return { request: old };
      if (path === '/catalog/vehicle-types') return { items: [old.vehicleType] };
      if (path === '/catalog/service-types') return { items: [{ code: 'TIRE', name: 'Vá lốp' }] };
      if (path.startsWith('/matching/companies?')) return { items: [
        { companyId: 2, serviceId: 3, companyName: old.company.name, serviceName: 'Vá lốp', price: 160000, rating: null },
        { companyId: 9, serviceId: 14, companyName: 'Trạm B', serviceName: 'Thay lốp', price: 210000, rating: null },
      ] };
      if (path === '/rescue-requests' && init.method === 'POST') {
        send(JSON.parse(init.body));
        return { request: { id: 13 } };
      }
      throw new Error(path);
    });
    const u = userEvent.setup();
    render(<MemoryRouter initialEntries={['/requests/12']}>
      <Routes>
        <Route path="/requests/:id" element={<TrackRequestPage />} />
        <Route path="/requests/new" element={<CreateRequestPage />} />
        <Route path="/requests/13" element={<p>Đơn mới #13</p>} />
      </Routes>
    </MemoryRouter>);
    await u.click(await screen.findByRole('link', { name: 'Tìm đơn vị cứu hộ khác' }));
    expect(await screen.findByText('210.000 đ')).toBeTruthy();
    expect(screen.getByText('160.000 đ')).toBeTruthy();
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('TIRE');
    expect(screen.queryByRole('radio', { checked: true })).toBeNull();
    expect((button('Gửi yêu cầu cứu hộ') as HTMLButtonElement).disabled).toBe(true);
    expect(mocks.apiFetch).toHaveBeenCalledWith(expect.stringContaining('lat=21.0285&lng=105.8542&serviceTypeCode=TIRE'));
    if (status === 'Rejected') {
      await u.click(screen.getByText(/Sửa thông tin sự cố/));
      expect(screen.getByRole('radio', { name: 'Ô tô', checked: true })).toBeTruthy();
      expect(screen.getByDisplayValue(old.address)).toBeTruthy();
      expect(screen.getByDisplayValue(old.contactPhone)).toBeTruthy();
      expect(screen.getByAltText('Ảnh hiện trường').getAttribute('src')).toBe(old.photoUrl);
      await u.type(screen.getByDisplayValue(old.address), ' bên trái');
      await u.click(button('Phân tích & Tìm cứu hộ'));
    }
    await u.click(await screen.findByRole('radio', { name: /Trạm B/ }));
    expect(send).not.toHaveBeenCalled();
    await u.click(button('Gửi yêu cầu cứu hộ'));
    expect(await screen.findByText('Đơn mới #13')).toBeTruthy();
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({
      companyId: 9, serviceId: 14, vehicleTypeCode: 'CAR', lat: old.lat, lng: old.lng,
      address: old.address + (status === 'Rejected' ? ' bên trái' : ''), description: old.description,
      photoUrl: old.photoUrl, contactPhone: old.contactPhone,
      classification: { source: 'MANUAL', incidentType: 'FLAT_TIRE', urgency: 'MEDIUM', confidence: null },
    });
    expect(mocks.apiFetch.mock.calls.some(([path]) => /^\/(location|ai)\//.test(path))).toBe(false);
  });

  it('S03 giữ loại dịch vụ khách chọn dù AI từng gợi ý khác, phân tích lại khi sửa mô tả', async () => {
    const old = { ...request, status: 'Cancelled', address: 'Ngay cạnh trạm xăng',
      classification: { incidentType: 'ACCIDENT', confidence: 0.8, urgency: 'HIGH', source: 'AI' } };
    mocks.apiFetch.mockImplementation(async path => {
      if (path === '/rescue-requests/12') return { request: old };
      if (path === '/catalog/service-types') return { items: [
        { code: 'TIRE', name: 'Vá lốp' }, { code: 'FUEL', name: 'Nhiên liệu' },
      ] };
      if (path === '/ai/classify') return { incidentType: 'OUT_OF_FUEL', urgency: 'MEDIUM', suggestedServiceTypeCode: 'FUEL' };
      return { items: [] };
    });
    const u = userEvent.setup();
    render(<MemoryRouter initialEntries={['/requests/new?from=12']}><CreateRequestPage /></MemoryRouter>);
    expect(await screen.findByDisplayValue('Vá lốp')).toBeTruthy();
    await u.click(screen.getByText(/Sửa thông tin sự cố/));
    await u.click(button('Chọn vị trí khác'));
    expect(screen.getByDisplayValue(old.address)).toBeTruthy();
    const description = screen.getByLabelText('Mô tả sự cố');
    await u.clear(description);
    await u.type(description, 'Xe máy đã hết xăng');
    await u.click(button('Phân tích & Tìm cứu hộ'));
    expect(await screen.findByDisplayValue('Nhiên liệu')).toBeTruthy();
    expect(mocks.apiFetch).toHaveBeenCalledWith(expect.stringContaining('lat=21.03&lng=105.85&serviceTypeCode=FUEL'));
    expect(mocks.apiFetch.mock.calls.filter(([path]) => path === '/ai/classify')).toHaveLength(1);
  });

  it.each([request, { ...request, status: 'Cancelled', user: { id: 2 } }, null])(
    'S03 không dùng nguồn đang mở, khác chủ hoặc không tồn tại (#%#)', async source => {
      if (source) mocks.apiFetch.mockResolvedValueOnce({ request: source });
      else mocks.apiFetch.mockRejectedValueOnce(new Error('Không tìm thấy yêu cầu cứu hộ'));
      render(<MemoryRouter initialEntries={['/requests/new?from=12']}><CreateRequestPage /></MemoryRouter>);
      expect(await screen.findByRole('link', { name: 'Tạo yêu cầu mới' })).toBeTruthy();
      expect(screen.queryByText(/thủng lốp sau/)).toBeNull();
      expect(mocks.apiFetch).toHaveBeenCalledTimes(1);
    });

  it('S01 xếp đơn chờ tiền vào nhóm đang mở và ẩn ETA', async () => {
    mocks.apiFetch.mockResolvedValue({ items: [{ ...waiting, paymentStatus: 'Reported' }, { ...completed, id: 13 }] });
    render(<MemoryRouter><RescueHomePage /></MemoryRouter>);
    const open = within(await screen.findByRole('region', { name: 'Yêu cầu đang xử lý' }));
    expect(open.getByText('Chờ thanh toán')).toBeTruthy();
    expect(open.getByText('Chờ công ty xác nhận')).toBeTruthy();
    expect(screen.queryByText(/Dự kiến đến/)).toBeNull();
    expect(within(screen.getByRole('region', { name: 'Lịch sử yêu cầu' })).getByText('Hoàn tất')).toBeTruthy();
  });

  it('C-02 xử lý xong mở thanh toán, mất phản hồi xác nhận vẫn tải lại đúng đơn hoàn tất', async () => {
    let current: RescueRequest = { ...waiting, status: 'InProgress', paymentStatus: null, revision: 3 };
    mocks.apiFetch.mockImplementation(async (path, init) => {
      if (path.includes('/messages')) return { items: [] };
      if (path === '/rescue-requests') return { items: [current] };
      if (path.endsWith('/complete')) {
        expect(init.method).toBe('POST');
        current = waiting;
      }
      if (path.endsWith('/payment')) {
        current = completed;
        throw new Error('Mất phản hồi.');
      }
      return { request: current };
    });
    const u = userEvent.setup();
    render(<MemoryRouter><DispatchPage /></MemoryRouter>);
    await u.click(await screen.findByText('#12'));
    await u.click(button('Đã xử lý xong'));
    await u.click(button('Chuyển sang chờ thanh toán'));
    const detail = within(screen.getByRole('region', { name: 'Chi tiết yêu cầu' }));
    expect(await detail.findByText('Chờ thanh toán')).toBeTruthy();
    expect(detail.queryByText('Hoàn tất lúc')).toBeNull();
    expect(detail.queryByText('Cập nhật ETA')).toBeNull();
    await u.click(button('Đã nhận đủ tiền'));
    await u.click(button('Xác nhận'));
    expect(await detail.findByText('Đã thanh toán')).toBeTruthy();
    expect(detail.getByText('Hoàn tất lúc')).toBeTruthy();
    expect(detail.queryByText('Đã nhận đủ tiền')).toBeNull();
  });

  it.each([false, true])('Chờ thanh toán tự cập nhật, không lùi khi GET cũ về muộn (công ty = %s)', async company => {
    const timers = vi.spyOn(globalThis, 'setInterval');
    let current: PaymentRequest = waiting;
    let delayed: ((r: { request: RescueRequest }) => void) | undefined;
    let hold = false;
    mocks.apiFetch.mockImplementation(async (path, init) => {
      if (path.includes('/messages')) return { items: [] };
      if (path === '/rescue-requests') return { items: [current] };
      if (path.endsWith('/payment')) {
        expect(init.method).toBe('PUT');
        expect(init.body).toBeUndefined();
        current = company ? completed : { ...waiting, paymentStatus: 'Reported', revision: 5 };
      } else if (hold) {
        hold = false;
        return new Promise(resolve => { delayed = resolve; });
      }
      return { request: current };
    });
    const u = userEvent.setup();
    if (company) {
      render(<MemoryRouter><DispatchPage /></MemoryRouter>);
      await u.click(await screen.findByText('#12'));
    } else track();
    expect(await screen.findByText('Chưa có xác nhận')).toBeTruthy();
    expect(screen.getAllByText('180.000 đ')).toHaveLength(1);
    expect(screen.queryByText('150.000 đ')).toBeNull();
    const label = company ? 'Đã nhận đủ tiền' : 'Đã trả tiền';
    await u.click(button(label));
    await u.click(button('Chưa'));
    expect(mocks.apiFetch.mock.calls.some(([p]) => p.endsWith('/payment'))).toBe(false);
    const tick = timers.mock.calls.filter(([, ms]) => ms === 5000).at(-1)![0] as () => Promise<void>;
    hold = true;
    let pending!: Promise<void>;
    await act(async () => { pending = tick(); });
    expect(delayed).toBeDefined();
    await u.click(button(label));
    await u.click(button('Xác nhận'));
    await act(async () => { delayed!({ request: waiting }); await pending; });
    expect(screen.getByText(company ? 'Đã thanh toán' : 'Chờ công ty xác nhận')).toBeTruthy();
    if (!company) {
      expect(screen.queryByText('Gửi đánh giá')).toBeNull();
      expect(screen.queryByText('Hủy yêu cầu')).toBeNull();
      expect(screen.queryByText(/xem cẩm nang/)).toBeNull();
      expect(screen.queryByText('Hoàn tất lúc')).toBeNull();
      current = completed;
      await act(async () => { await tick(); });
      expect(screen.getByText('Đã thanh toán')).toBeTruthy();
      expect(button('Gửi đánh giá')).toBeTruthy();
    }
    expect(screen.queryByText(label)).toBeNull();
  });

  it('C-02 tự thấy khách báo trả trên đơn chờ thanh toán, không có ô sửa tiền', async () => {
    const timers = vi.spyOn(globalThis, 'setInterval');
    let current: PaymentRequest = waiting;
    mocks.apiFetch.mockImplementation(async path => {
      if (path.includes('/messages')) return { items: [] };
      return path === '/rescue-requests' ? { items: [current] } : { request: current };
    });
    const u = userEvent.setup();
    render(<MemoryRouter><DispatchPage /></MemoryRouter>);
    await u.click(await screen.findByText('#12'));
    expect(await screen.findByText('Chưa có xác nhận')).toBeTruthy();
    current = { ...waiting, paymentStatus: 'Reported', revision: 5 };
    const tick = timers.mock.calls.filter(([, ms]) => ms === 5000).at(-1)![0] as () => Promise<void>;
    await act(async () => { await tick(); });
    expect(screen.getByText('Chờ công ty xác nhận')).toBeTruthy();
    expect(button('Đã nhận đủ tiền')).toBeTruthy();
    expect(screen.queryByRole('spinbutton')).toBeNull();
  });

  it('S04 đọc lại sau mất phản hồi PUT, chỉ hiện đánh giá khi đã hoàn tất', async () => {
    let current: PaymentRequest = waiting;
    mocks.apiFetch.mockImplementation(async path => {
      if (path.includes('/messages')) return { items: [] };
      if (path.endsWith('/payment')) {
        current = completed;
        throw new Error('Mất phản hồi.');
      }
      return { request: current };
    });
    const u = userEvent.setup();
    track();
    await u.click(await screen.findByText('Đã trả tiền'));
    await u.click(button('Xác nhận'));
    expect(await screen.findByText('Đã thanh toán')).toBeTruthy();
    expect(screen.queryByText('Đã trả tiền')).toBeNull();
    expect(screen.queryByText('Đã nhận dịch vụ')).toBeNull();
    expect(button('Gửi đánh giá')).toBeTruthy();
    expect(screen.getByText('Đã thanh toán')).toBeTruthy();
  });
});
