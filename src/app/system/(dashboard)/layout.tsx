import AdminShell from '@/components/admin/AdminShell';

/**
 * Authenticated admin shell — sidebar + main content area.
 * Mobile: hamburger-driven drawer. Desktop: fixed sidebar.
 * Does NOT wrap /system/login.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
