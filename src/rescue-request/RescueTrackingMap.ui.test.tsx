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

const startedAt = '2026-12-29T01:00:00.000Z';
const request = {
  status: 'InProgress', startedAt, etaMinutes: 5, lat: 22, lng: 106,
  company: { id: 1, name: 'Cứu hộ Tràng Tiền', stationLat: 20, stationLng: 104, phone: '0900000201' },
} satisfies ComponentProps<typeof RescueTrackingMap>['request'];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Xe cứu hộ mô phỏng trên S04', () => {
  it('chờ công ty bắt đầu, di chuyển trong 5 phút và dừng tại vị trí sự cố', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(startedAt));
    const { rerender } = render(<RescueTrackingMap request={{ ...request, status: 'Accepted', startedAt: null }} />);
    expect(screen.queryByTestId('vehicle')).toBeNull();

    rerender(<RescueTrackingMap request={request} />);
    expect(screen.getByTestId('vehicle').textContent).toBe('20, 104');
    expect(screen.getByText('Vị trí mô phỏng')).toBeTruthy();
    act(() => vi.advanceTimersByTime(150_000));
    expect(screen.getByTestId('vehicle').textContent).toBe('21, 105');
    expect(screen.getByText('Dự kiến còn 2 phút 30 giây')).toBeTruthy();
    expect(screen.getByLabelText('Trạm Cứu hộ Tràng Tiền').textContent).toBe('20, 104');
    expect(screen.getByLabelText('Vị trí sự cố').textContent).toBe('22, 106');

    act(() => vi.advanceTimersByTime(200_000));
    expect(screen.getByTestId('vehicle').textContent).toBe('22, 106');
    expect(screen.getByRole('status').textContent).toBe('Đã đến nơi (mô phỏng)');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('khôi phục tiến độ khi mở màn giữa chừng và dừng đồng hồ khi đơn chờ thanh toán', () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse(startedAt) + 150_000);
    const { rerender } = render(<RescueTrackingMap request={request} />);
    expect(screen.getByTestId('vehicle').textContent).toBe('21, 105');

    rerender(<RescueTrackingMap request={{ ...request, status: 'AwaitingPayment' }} />);
    expect(screen.queryByTestId('vehicle')).toBeNull();
    expect(screen.getByLabelText('Vị trí sự cố')).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
  });
});
