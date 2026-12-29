import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import type { MarkersMap } from '../shared/ui/map.tsx';
import { RescueTrackingMap } from './RescueTrackingMap.tsx';

vi.mock('../shared/ui/map.tsx', () => ({
  MarkersMap: ({ markers, vehicle }: ComponentProps<typeof MarkersMap>) => (
    <div>
      {markers.map(marker => <span key={marker.id} aria-label={marker.label}>{marker.lat}, {marker.lng}</span>)}
      {vehicle && <span data-testid="vehicle" aria-label={vehicle.label}>{vehicle.lat}, {vehicle.lng}</span>}
    </div>
  ),
}));

const apiFetch = vi.hoisted(() => vi.fn().mockResolvedValue({ points: null }));
vi.mock('../auth/session.tsx', () => ({ apiFetch }));

const startedAt = '2026-12-29T01:00:00.000Z';
const request = {
  id: 42, status: 'InProgress', startedAt, etaMinutes: 5, lat: 22, lng: 106,
  etaUpdatedAt: null, etaProgress: 0,
  company: { id: 1, name: 'Cứu hộ Tràng Tiền', stationLat: 20, stationLng: 104, phone: '0900000201' },
} satisfies ComponentProps<typeof RescueTrackingMap>['request'];

afterEach(() => {
  cleanup();
  apiFetch.mockClear();
  vi.useRealTimers();
});

describe('Xe cứu hộ mô phỏng trên S04', () => {
  it('khi API tuyến lỗi, xe vẫn chạy thẳng và ETA vẫn đếm mà không gọi lại mỗi giây', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(startedAt));
    apiFetch.mockRejectedValueOnce(new Error('Mất kết nối'));
    await act(async () => { render(<RescueTrackingMap request={request} />); });
    act(() => vi.advanceTimersByTime(150_000));
    expect(screen.getByTestId('vehicle').textContent).toBe('21, 105');
    expect(screen.getByRole('timer').textContent).toBe('2 phút 30 giây');
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });

  it('chờ công ty bắt đầu, di chuyển trong 5 phút và dừng tại vị trí sự cố', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(startedAt));
    const { rerender } = render(<RescueTrackingMap request={{ ...request, status: 'Accepted', startedAt: null }} />);
    expect(screen.queryByTestId('vehicle')).toBeNull();

    expect(apiFetch).not.toHaveBeenCalled();
    await act(async () => rerender(<RescueTrackingMap request={request} />));
    expect(screen.getByTestId('vehicle').textContent).toBe('20, 104');
    expect(screen.queryByText('Vị trí mô phỏng')).toBeNull();
    expect(screen.getByRole('timer').textContent).toBe('5 phút 00 giây');
    act(() => vi.advanceTimersByTime(150_000));
    expect(screen.getByTestId('vehicle').textContent).toBe('21, 105');
    expect(screen.getByRole('timer').textContent).toBe('2 phút 30 giây');
    expect(screen.getByLabelText('Trạm Cứu hộ Tràng Tiền').textContent).toBe('20, 104');
    expect(screen.getByLabelText('Vị trí sự cố').textContent).toBe('22, 106');

    act(() => vi.advanceTimersByTime(200_000));
    expect(screen.getByTestId('vehicle').textContent).toBe('22, 106');
    expect(screen.getByRole('status').textContent).toBe('Đã đến nơi');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('nhận ETA chậm một lượt polling không làm xe đi lùi, mở lại và rút ngắn ETA không nhảy đến đích', async () => {
    vi.useFakeTimers();
    const start = Date.parse(startedAt);
    vi.setSystemTime(start + 125_000);
    const view = render(<RescueTrackingMap request={request} />);
    await act(async () => {});
    const prior = screen.getByTestId('vehicle').textContent;
    const slower = { ...request, etaUpdatedAt: new Date(start + 120_000).toISOString(), etaProgress: 0.4, etaMinutes: 10 };
    view.rerender(<RescueTrackingMap request={slower} />);
    expect(screen.getByTestId('vehicle').textContent).toBe(prior);
    expect(screen.getByRole('timer').textContent).toBe('9 phút 55 giây');
    view.unmount();
    vi.setSystemTime(start + 420_000);
    const reopened = render(<RescueTrackingMap request={slower} />);
    await act(async () => {});
    expect(screen.getByTestId('vehicle').textContent).toBe('21.4, 105.4');
    const faster = { ...request, etaUpdatedAt: new Date().toISOString(), etaProgress: 0.7, etaMinutes: 1 };
    reopened.rerender(<RescueTrackingMap request={faster} />);
    expect(screen.getByRole('timer').textContent).toBe('1 phút 00 giây');
    expect(screen.getByTestId('vehicle').textContent).toBe('21.4, 105.4');
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByTestId('vehicle').textContent).toBe('22, 106');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('khôi phục tiến độ khi mở màn giữa chừng và dừng đồng hồ khi đơn chờ thanh toán', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse(startedAt) + 150_000);
    const { rerender } = render(<RescueTrackingMap request={request} />);
    await act(async () => {});
    expect(screen.getByTestId('vehicle').textContent).toBe('21, 105');

    rerender(<RescueTrackingMap request={{ ...request, status: 'AwaitingPayment' }} />);
    expect(screen.queryByTestId('vehicle')).toBeNull();
    expect(screen.getByLabelText('Vị trí sự cố')).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
  });
});
