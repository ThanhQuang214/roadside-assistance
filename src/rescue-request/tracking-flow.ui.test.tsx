import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import DispatchPage from './DispatchPage.tsx';
import TrackRequestPage from './TrackRequestPage.tsx';
import RescueHomePage from './RescueHomePage.tsx';

const apiFetch = vi.hoisted(() => vi.fn());
vi.mock('../auth/session.tsx', () => ({ apiFetch, useAuth: () => ({ user: { fullName: 'An' } }) }));
vi.mock('../feedback-chat/ChatPanel.tsx', () => ({ ChatPanel: () => null }));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('S01, S04 và C-02 cùng đếm ETA. Hai bản đồ Leaflet di chuyển và dừng cùng lúc', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-29T01:00:00Z'));
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  // jsdom không tính kích thước phần tử. Giữ nguyên Leaflet để kiểm tra cả ghim và hai nét đường.
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(260);
  const accepted = {
    id: 20, status: 'Accepted', revision: 2, acceptedAt: new Date().toISOString(),
    etaMinutes: 5, etaUpdatedAt: null, etaProgress: 0, startedAt: null,
    lat: 21.0249, lng: 105.8412, service: { name: 'Vá lốp' }, vehicleType: { name: 'Xe máy' },
    user: { id: 1, fullName: 'An' }, approvedBy: 1, quotedPrice: 150000, paymentStatus: null,
    company: { id: 1, name: 'Tràng Tiền', stationLat: 21.0221, stationLng: 105.8584 },
  };
  let current = { ...accepted, startedAt: null as string | null };
  apiFetch.mockImplementation(async (path: string) => {
    if (path.endsWith('/route')) return { points: [
      { lat: 21.0221, lng: 105.8584 },
      { lat: 21.03, lng: 105.8584 },
      { lat: 21.03, lng: 105.8412 },
      { lat: 21.0249, lng: 105.8412 },
    ] };
    if (path.endsWith('/start')) {
      current = { ...current, status: 'InProgress', revision: 3, startedAt: new Date().toISOString() };
    }
    return path === '/rescue-requests' ? { items: [current] } : { request: current };
  });
  await act(async () => {
    render(<MemoryRouter initialEntries={['/requests/20']}>
      <RescueHomePage />
      <Routes><Route path="/requests/:id" element={<TrackRequestPage />} /></Routes>
      <DispatchPage />
    </MemoryRouter>);
  });
  await act(async () => { fireEvent.click(screen.getByText('#20')); });
  const cars = () => [...document.querySelectorAll<HTMLElement>('.leaflet-marker-icon[title^="Xe cứu hộ"]')];
  const positions = () => cars().map(m => m.style.transform || m.style.left + m.style.top);
  expect(cars()).toHaveLength(0);
  await act(async () => { fireEvent.click(screen.getByText('Bắt đầu xử lý')); });
  const advance = async (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
  await advance(5000);
  expect(cars()).toHaveLength(2);
  expect(screen.getAllByRole('link', { name: 'OSRM' })).toHaveLength(2);
  expect(document.querySelectorAll('.leaflet-overlay-pane path')).toHaveLength(4);
  const start = positions();
  await advance(145_000);
  expect(positions()[0]).not.toBe(start[0]);
  expect(positions()[0]).toBe(positions()[1]);
  // Đến giữa hành trình, mỗi đoạn đường trên mỗi bản đồ đều chứa một khúc rẽ.
  for (const line of document.querySelectorAll('.leaflet-overlay-pane path')) {
    expect(line.getAttribute('d')?.match(/L/g)?.length).toBeGreaterThanOrEqual(2);
  }
  expect(screen.getAllByText('2 phút 30 giây')).toHaveLength(2);
  expect(screen.getByText('ETA · 2 phút 30 giây')).toBeTruthy();
  expect(screen.queryByText('Vị trí mô phỏng')).toBeNull();
  await advance(150_000);
  expect(screen.getAllByText('Đã đến nơi')).toHaveLength(3);
  expect(cars()).toHaveLength(2);
  expect(cars().every(m => m.title.includes('đã đến nơi'))).toBe(true);
  expect(screen.getByText('Đã xử lý xong')).toBeTruthy();
  expect(apiFetch.mock.calls.filter(([path]) => path.endsWith('/route'))).toHaveLength(2);
});
