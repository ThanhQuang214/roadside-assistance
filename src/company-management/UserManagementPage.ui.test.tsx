import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { apiFetch, ApiError } from '../auth/session.tsx';
import UserManagementPage from './UserManagementPage.tsx';

vi.mock('../auth/session.tsx', { spy: true });

it('AD-04: đơn phát sinh sau khi mở hộp thoại, giữ lý do 409 và cho thử lại rồi mở khóa', async () => {
  const company = { id: 17, email: 'tram@test.vn', role: 'COMPANY', fullName: 'Trạm A', isLocked: false };
  const conflict = 'Không thể khóa công ty vì còn đơn đang chờ, đã tiếp nhận, đang cứu hộ hoặc chờ thanh toán.';
  const api = vi.mocked(apiFetch);
  api.mockResolvedValueOnce({ items: [company] });
  const u = userEvent.setup();
  render(<MemoryRouter initialEntries={['/admin/users']}><UserManagementPage /></MemoryRouter>);
  await u.click(await screen.findByRole('button', { name: 'Khóa' }));
  const dialog = within(screen.getByRole('dialog'));
  const confirm = dialog.getByRole('button', { name: 'Khóa tài khoản' });
  api.mockRejectedValueOnce(new ApiError(409, 'CONFLICT', conflict));
  await u.click(confirm);
  expect(api).toHaveBeenLastCalledWith('/admin/users/17', { method: 'PATCH', body: '{"isLocked":true}' });
  expect((await dialog.findByRole('alert')).textContent).toBe(conflict);
  expect(screen.getByText('Hoạt động')).toBeTruthy();

  const locked = { ...company, isLocked: true };
  api.mockResolvedValueOnce({ user: locked }).mockResolvedValueOnce({ items: [locked] });
  await u.click(confirm);
  const unlock = await screen.findByRole('button', { name: 'Mở khóa' });
  expect(screen.queryByText(conflict)).toBeNull();
  api.mockResolvedValueOnce({ user: company }).mockResolvedValueOnce({ items: [company] });
  await u.click(unlock);
  expect(api).toHaveBeenCalledWith('/admin/users/17', { method: 'PATCH', body: '{"isLocked":false}' });
  expect(await screen.findByText('Hoạt động')).toBeTruthy();
});
