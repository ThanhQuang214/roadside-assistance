import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminStatsPage from '../company-management/AdminStatsPage.tsx';
import ReviewModerationPage from '../company-management/ReviewModerationPage.tsx';
import { ChatPanel } from './ChatPanel.tsx';
import { ReviewForm } from './reviews.tsx';

const mocks = vi.hoisted(() => ({ apiFetch: vi.fn() }));
vi.mock('../auth/session.tsx', () => ({
  apiFetch: mocks.apiFetch,
  useAuth: () => ({ user: { id: 1, fullName: 'Nguyễn Văn An', role: 'USER' } }),
}));

const msg = (id: number, senderUserId: number, content: string) =>
  ({ id, requestId: 12, senderUserId, content, createdAt: '2026-12-03T02:00:00.000Z', readAt: null });

beforeEach(() => { mocks.apiFetch.mockReset(); });

describe('Tuần 3 – đánh giá, chat, quản trị', () => {
  it('UC06: bắt chọn sao trước khi gửi, gửi đúng body rồi báo xong; lỗi máy chủ hiện banner', async () => {
    const onDone = vi.fn();
    mocks.apiFetch.mockRejectedValueOnce(new Error('Bạn đã đánh giá đơn cứu hộ này.')).mockResolvedValueOnce({ review: {} });
    const user = userEvent.setup();
    render(<ReviewForm requestId={12} companyName="Cứu hộ Hà Nội" onDone={onDone} />);

    await user.click(screen.getByRole('button', { name: 'Gửi đánh giá' }));
    expect(screen.getByText('Vui lòng chọn số sao từ 1 đến 5.')).toBeTruthy();
    expect(mocks.apiFetch).not.toHaveBeenCalled();

    await user.click(screen.getByRole('radio', { name: '4 sao – Tốt' }));
    await user.type(screen.getByRole('textbox', { name: 'Nhận xét (không bắt buộc)' }), 'Đến nhanh');
    await user.click(screen.getByRole('button', { name: 'Gửi đánh giá' }));
    expect(await screen.findByText('Bạn đã đánh giá đơn cứu hộ này.')).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Gửi đánh giá' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(mocks.apiFetch).toHaveBeenLastCalledWith('/rescue-requests/12/review', { method: 'POST', body: JSON.stringify({ stars: 4, comment: 'Đến nhanh' }) });
  });

  it('UC07: hiện tin hai bên, gửi xong tải theo afterId; lỗi gửi giữ nội dung; đơn kết thúc chỉ xem', async () => {
    let posted = false;
    mocks.apiFetch.mockImplementation((path: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        if (!posted) { posted = true; return Promise.reject(new Error('Không thể kết nối máy chủ, vui lòng thử lại.')); }
        return Promise.resolve({ message: msg(3, 1, 'Tôi ở cạnh cây xăng') });
      }
      if (path.endsWith('afterId=0')) return Promise.resolve({ items: [msg(1, 1, 'Chào anh'), msg(2, 7, 'Đội đang tới')] });
      if (path.endsWith('afterId=2')) return Promise.resolve({ items: [msg(3, 1, 'Tôi ở cạnh cây xăng')] });
      return Promise.resolve({ items: [] });
    });
    const user = userEvent.setup();
    const { unmount } = render(<ChatPanel requestId={12} otherName="Cứu hộ Hà Nội" canSend />);

    const log = screen.getByRole('log', { name: 'Tin nhắn' });
    expect(await within(log).findByText('Đội đang tới')).toBeTruthy();
    expect(within(log).getByText(/Bạn ·/)).toBeTruthy();
    expect(within(log).getByText(/Cứu hộ Hà Nội ·/)).toBeTruthy();

    const input = screen.getByRole('textbox', { name: 'Tin nhắn' }) as HTMLInputElement;
    await user.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(screen.getByText('Tin nhắn phải có từ 1 đến 1000 ký tự.')).toBeTruthy();
    await user.type(input, 'Tôi ở cạnh cây xăng');
    await user.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(await screen.findByText('Không thể kết nối máy chủ, vui lòng thử lại.')).toBeTruthy();
    expect(input.value).toBe('Tôi ở cạnh cây xăng');

    await user.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(await within(log).findByText('Tôi ở cạnh cây xăng')).toBeTruthy();
    expect(input.value).toBe('');
    expect(mocks.apiFetch).toHaveBeenCalledWith('/rescue-requests/12/messages?afterId=2');
    unmount();

    render(<ChatPanel requestId={12} otherName="Cứu hộ Hà Nội" canSend={false} />);
    expect(screen.getByText('Đơn cứu hộ đã kết thúc, chỉ xem lại được tin nhắn.')).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Tin nhắn' })).toBeNull();
  });

  it('UC07: hiện Đã xem dưới đúng tin đã đọc khi polling không trả tin mới', async () => {
    vi.useFakeTimers();
    mocks.apiFetch
      .mockResolvedValueOnce({ items: [msg(1, 1, 'Tôi đứng cạnh cây xăng'), msg(2, 1, 'Tôi mặc áo xanh')], lastReadOutgoingId: null })
      .mockResolvedValueOnce({ items: [], lastReadOutgoingId: 1 })
      .mockResolvedValueOnce({ items: [], lastReadOutgoingId: 2 });
    const chat = render(<ChatPanel requestId={12} otherName="Công ty" canSend />);
    try {
      await act(async () => {});
      expect(screen.queryByText('Đã xem')).toBeNull();
      await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
      expect(mocks.apiFetch).toHaveBeenLastCalledWith('/rescue-requests/12/messages?afterId=2');
      expect(within(screen.getByText('Tôi đứng cạnh cây xăng').parentElement!).getByText('Đã xem')).toBeTruthy();
      await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
      expect(within(screen.getByText('Tôi mặc áo xanh').parentElement!).getByText('Đã xem')).toBeTruthy();
      expect(screen.getAllByText('Đã xem')).toHaveLength(1);
    } finally {
      chat.unmount();
      vi.useRealTimers();
    }
  });

  it('UC07: gộp tin theo ID khi lượt tải trước trả về muộn, giữ bản nháp đang gõ', async () => {
    let finishLoad!: (value: unknown) => void;
    let finishSend!: () => void;
    mocks.apiFetch
      .mockImplementationOnce(() => new Promise((resolve) => { finishLoad = resolve; }))
      .mockImplementationOnce(() => new Promise<void>((resolve) => { finishSend = resolve; }))
      .mockResolvedValueOnce({ items: [msg(2, 1, 'Tin mới')], lastReadOutgoingId: 2 });
    const user = userEvent.setup();
    render(<ChatPanel requestId={12} otherName="Công ty" canSend />);
    const input = screen.getByRole('textbox', { name: 'Tin nhắn' }) as HTMLInputElement;
    await user.type(input, 'Tin mới');
    await user.click(screen.getByRole('button', { name: 'Gửi' }));
    await user.clear(input);
    await user.type(input, 'Bản nháp');
    await act(async () => finishSend());
    await act(async () => finishLoad({ items: [msg(1, 2, 'Tin trước'), msg(2, 1, 'Tin mới')], lastReadOutgoingId: null }));
    expect(input.value).toBe('Bản nháp');
    const messages = screen.getByRole('log').querySelectorAll('p');
    expect(Array.from(messages, (node) => node.textContent)).toEqual(['Tin trước', 'Tin mới']);
    expect(within(screen.getByText('Tin mới').parentElement!).getByText('Đã xem')).toBeTruthy();
  });

  it('UC12: trang thống kê hiện số liệu chính và bảng phân bố', async () => {
    mocks.apiFetch.mockResolvedValue({
      requests: { total: 10, completionRate: 0.75, byStatus: { Pending: 1, Accepted: 0, InProgress: 0, AwaitingPayment: 1, Completed: 6, Cancelled: 1, Rejected: 1 } },
      serviceTypes: [{ code: 'TIRE', name: 'Vá / thay lốp', count: 7 }, { code: 'FUEL', name: 'Tiếp nhiên liệu', count: 3 }],
      incidentTypes: [{ incidentType: 'FLAT_TIRE', count: 7 }],
      companies: { Pending: 2, Approved: 5, Rejected: 0 },
      reviews: { total: 4, hidden: 1, averageStars: 4.333 },
    });
    render(<MemoryRouter><AdminStatsPage /></MemoryRouter>);
    expect(await screen.findByText('75%')).toBeTruthy();
    expect(screen.getByText('1 chờ thanh toán').closest('section')?.textContent).toContain('Đơn đang mở2');
    expect(screen.getByRole('row', { name: /Chờ thanh toán/ })).toBeTruthy();
    expect(screen.getByText('4.3 ★')).toBeTruthy();
    expect(screen.getByText('3 đánh giá hiển thị · 1 bị ẩn')).toBeTruthy();
    const services = screen.getByRole('table', { name: 'Tần suất sử dụng dịch vụ' });
    expect(within(services).getByRole('row', { name: /Vá \/ thay lốp/ }).textContent).toContain('7 (70%)');
  });

  it('UC11: ẩn đánh giá gọi PATCH rồi tải lại; xóa phải xác nhận', async () => {
    const review = { id: 5, requestId: 12, stars: 1, comment: 'Lừa đảo!!!', isHidden: false, createdAt: '2026-12-03T02:00:00.000Z',
      user: { id: 1, fullName: 'Khách A' }, company: { id: 2, name: 'Cứu hộ Hà Nội' } };
    mocks.apiFetch.mockImplementation((_path: string, init?: RequestInit) =>
      Promise.resolve(init?.method ? (init.method === 'DELETE' ? undefined : { review: { ...review, isHidden: true } }) : { items: [review] }));
    const user = userEvent.setup();
    render(<MemoryRouter><ReviewModerationPage /></MemoryRouter>);

    await user.click(await screen.findByRole('button', { name: 'Ẩn' }));
    expect(mocks.apiFetch).toHaveBeenCalledWith('/admin/reviews/5', { method: 'PATCH', body: JSON.stringify({ isHidden: true }) });
    expect(await screen.findByText('Đã ẩn đánh giá #5')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Xóa' }));
    expect(mocks.apiFetch).not.toHaveBeenCalledWith('/admin/reviews/5', { method: 'DELETE' });
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Xóa vĩnh viễn' }));
    await waitFor(() => expect(mocks.apiFetch).toHaveBeenCalledWith('/admin/reviews/5', { method: 'DELETE' }));
  });
});
