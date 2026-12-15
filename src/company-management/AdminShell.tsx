// Khung phân hệ Quản trị (sidebar 240 px theo UI Guidelines) dùng chung cho AD-01 … AD-04.
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';

const NAV: [string, string][] = [
  ['/admin', 'Thẩm định đơn vị cứu hộ'],
  ['/admin/stats', 'Thống kê vận hành'],
  ['/admin/reviews', 'Kiểm duyệt đánh giá'],
  ['/admin/users', 'Quản lý tài khoản'],
  ['/account', 'Tài khoản'],
];
const ITEM = 'rounded-control px-3 py-2 text-body-sm';

export function AdminShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen">
      <nav aria-label="Phân hệ quản trị" className="flex w-[var(--layout-admin-sidebar)] shrink-0 flex-col gap-1 border-r border-border bg-surface p-4">
        <p className="mb-4 px-3 text-heading">Cứu hộ xe · Quản trị</p>
        {NAV.map(([to, label]) => (to === pathname
          ? <span key={to} aria-current="page" className={`${ITEM} bg-status-active-bg font-medium text-status-active-fg`}>{label}</span>
          : <Link key={to} to={to} className={`${ITEM} text-text-sub hover:bg-background`}>{label}</Link>))}
      </nav>
      {children}
    </div>
  );
}
