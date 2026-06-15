'use client';

import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Settings,
  LogOut,
  PlusCircle,
  FolderTree,
  Eye,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { logoutAction } from '@/lib/actions/auth';
import AdminProviders from './AdminUI';

const NAV_ITEMS = [
  { href: '/system', icon: LayoutDashboard, label: 'Дашборд' },
  { href: '/system/projects', icon: Briefcase, label: 'Проекты' },
  { href: '/system/categories', icon: FolderTree, label: 'Категории' },
  { href: '/system/content', icon: FileText, label: 'Контент сайта' },
  { href: '/system/services', icon: Settings, label: 'Услуги' },
  { href: '/system/preview', icon: Eye, label: 'Просмотр сайта' },
] as const;

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll while drawer is open + ESC closes
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const currentLabel = NAV_ITEMS.find((n) =>
    n.href === '/system' ? pathname === '/system' : pathname.startsWith(n.href)
  )?.label;

  return (
    <div className="min-h-screen lg:flex lg:h-screen lg:overflow-hidden">
      {/* Mobile topbar */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-3 bg-primary-dark text-white px-4 h-14 shadow-lg">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Открыть меню"
          aria-expanded={drawerOpen}
          className="-ml-2 p-2 inline-flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
        >
          <Menu size={22} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-none">IPEQ Admin</p>
          <p className="text-sm font-bold truncate leading-tight">{currentLabel ?? 'Админка'}</p>
        </div>
        <a
          href="/ru"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Открыть сайт в новой вкладке"
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <ExternalLink size={18} />
        </a>
      </header>

      {/* Sidebar — drawer on mobile, fixed on lg+ */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-primary-dark text-white flex flex-col transition-transform duration-300 ease-out lg:static lg:translate-x-0 lg:w-64 lg:flex-shrink-0 ${
          drawerOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Главное меню админки"
      >
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-xl font-bold tracking-tight">IPEQ Admin</h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Закрыть меню"
            className="lg:hidden -mr-2 p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/system' ? pathname === '/system' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${
                  active
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'hover:bg-white/5 text-white/70 hover:text-white'
                }`}
              >
                <Icon size={20} className="flex-shrink-0" />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <Link
            href="/system/add-project"
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary-base text-white hover:bg-primary-light transition-all shadow-lg shadow-primary-base/20"
          >
            <PlusCircle size={20} className="flex-shrink-0" />
            <span className="font-bold text-sm">Новый проект</span>
          </Link>
          <a
            href="/ru"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/5 text-white/60 hover:text-white transition group"
          >
            <ExternalLink size={18} className="flex-shrink-0" />
            <span className="font-medium text-sm">На сайт</span>
          </a>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-rose-500/10 text-white/60 hover:text-rose-300 transition group"
            >
              <LogOut size={18} className="flex-shrink-0" />
              <span className="font-medium text-sm">Выйти</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Backdrop */}
      {drawerOpen && (
        <button
          type="button"
          aria-label="Закрыть меню"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Main */}
      <main className="flex-1 lg:overflow-y-auto bg-[#F8FAFC]">
        <div className="p-4 sm:p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto">
          <AdminProviders>{children}</AdminProviders>
        </div>
      </main>
    </div>
  );
}
