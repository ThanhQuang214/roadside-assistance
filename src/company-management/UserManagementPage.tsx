// Quản lý tài khoản người dùng (khóa / mở khóa) – AdminUserView, màn hình AD-04 /admin/users (Tuần 4).
import { useEffect, useState, type FormEvent } from 'react';
import { apiFetch, ROLE_LABEL } from '../auth/session.tsx';
import type { Role } from '../auth/auth-validation.ts';
import { Alert, StatusChip, useToast } from '../shared/ui/feedback.tsx';
import { Button, Field, SelectField } from '../shared/ui/form.tsx';
import { formatDateTime } from '../shared/ui/format.ts';
import { ConfirmDialog } from '../shared/ui/modal.tsx';
import { AdminShell } from './AdminShell.tsx';

type Account = { id: number; email: string; phone: string; fullName: string; role: Role; isLocked: boolean; createdAt: string; companyName: string | null };
const TH = 'px-4 py-3 font-medium';

export default function UserManagementPage() {
  const [role, setRole] = useState<'' | Role>('');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Account[] | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [locking, setLocking] = useState<Account | null>(null);
  const [toast, showToast] = useToast();

  async function load() {
    const qs = new URLSearchParams({ ...(role && { role }), ...(q.trim() && { q: q.trim() }) }).toString();
    try {
      setItems((await apiFetch(`/admin/users${qs ? `?${qs}` : ''}`)).items);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => { load(); }, [role]);

  async function setLocked(a: Account, isLocked: boolean) {
    setBusyId(a.id);
    try {
      await apiFetch(`/admin/users/${a.id}`, { method: 'PATCH', body: JSON.stringify({ isLocked }) });
      showToast(isLocked ? `Đã khóa tài khoản ${a.email}` : `Đã mở khóa tài khoản ${a.email}`);
      setLocking(null);
      await load();
    } catch (e) {
      if (isLocked) throw e; // ConfirmDialog giữ lý do từ chối ngay bên cạnh tài khoản.
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell>
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-8">
        <h1 className="text-title">Quản lý tài khoản người dùng</h1>
        <form className="flex flex-wrap items-end gap-4" onSubmit={(e: FormEvent) => { e.preventDefault(); load(); }}>
          <div className="w-56">
            <SelectField label="Vai trò" value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
              <option value="">Tất cả</option>
              {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </SelectField>
          </div>
          <div className="w-80"><Field label="Tìm theo họ tên, email hoặc số điện thoại" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Button>Tìm</Button>
        </form>
        <p className="text-body-sm text-text-sub">Tài khoản bị khóa không đăng nhập được và bị đăng xuất ngay ở thao tác kế tiếp. Không thể khóa tài khoản quản trị viên.</p>
        {error && <Alert action={<Button size="sm" variant="secondary" onClick={() => { setError(''); load(); }}>Tải lại</Button>}>{error}</Alert>}

        <div className="overflow-x-auto rounded-card border border-border bg-surface">
          <table className="w-full text-left text-body-sm">
            <thead className="text-text-sub">
              <tr className="border-b border-border">
                <th className={TH}>Mã</th><th className={TH}>Họ tên</th><th className={TH}>Email</th><th className={TH}>Số điện thoại</th>
                <th className={TH}>Vai trò</th><th className={TH}>Ngày tạo</th><th className={TH}>Trạng thái</th><th className={TH}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items?.map((a) => (
                <tr key={a.id} className="h-12 border-b border-border last:border-0">
                  <td className="px-4 py-3 text-text-sub">#{a.id}</td>
                  <td className="px-4 py-3">{a.fullName}{a.companyName && a.companyName !== a.fullName && <><br /><span className="text-caption text-text-sub">{a.companyName}</span></>}</td>
                  <td className="px-4 py-3">{a.email}</td>
                  <td className="px-4 py-3">{a.phone}</td>
                  <td className="px-4 py-3">{ROLE_LABEL[a.role]}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDateTime(a.createdAt)}</td>
                  <td className="px-4 py-3"><StatusChip tone={a.isLocked ? 'closed' : 'completed'}>{a.isLocked ? 'Đã khóa' : 'Hoạt động'}</StatusChip></td>
                  <td className="px-4 py-3">
                    {a.role !== 'ADMIN' && (a.isLocked
                      ? <Button size="sm" variant="secondary" loading={busyId === a.id} onClick={() => setLocked(a, false)}>Mở khóa</Button>
                      : <Button size="sm" variant="danger" disabled={busyId === a.id} onClick={() => setLocking(a)}>Khóa</Button>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items?.length === 0 && <p className="p-6 text-center text-text-sub">Không có tài khoản nào.</p>}
          {!items && !error && <p className="p-6 text-center text-text-sub">Đang tải…</p>}
        </div>
      </main>

      {locking && (
        <ConfirmDialog title={`Khóa tài khoản #${locking.id}`} danger confirmLabel="Khóa tài khoản"
          message={<>Tài khoản <b>{locking.email}</b> ({ROLE_LABEL[locking.role]}) sẽ không đăng nhập được cho đến khi được mở khóa.
            {locking.role === 'COMPANY' && ' Chỉ có thể khóa khi công ty không còn đơn mở, kể cả đơn chờ thanh toán.'}</>}
          onConfirm={() => setLocked(locking, true)} onClose={() => setLocking(null)} />
      )}
      {toast}
    </AdminShell>
  );
}
