import prisma from '@/lib/db/prisma';
import {
  Briefcase,
  TrendingUp,
  Clock,
  FileText,
  Settings,
  PlusCircle,
  FolderTree,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboard() {
  let stats = { projects: 0, services: 0, categories: 0 };

  try {
    const [projectsCount, servicesCount, categoriesCount] = await Promise.all([
      prisma.project.count(),
      prisma.service.count(),
      prisma.category.count(),
    ]);

    stats = {
      projects: projectsCount,
      services: servicesCount,
      categories: categoriesCount,
    };
  } catch (error: any) {
    const errorMessage = error?.message || 'Неизвестная ошибка подключения';

    return (
      <div className="max-w-3xl mx-auto p-6 sm:p-10 bg-rose-50 rounded-[2rem] border border-rose-100">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={22} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-rose-900 uppercase tracking-tight mb-1">
              Ошибка подключения к базе данных
            </h2>
            <p className="text-rose-700 font-medium text-sm">{errorMessage}</p>
          </div>
        </div>
        <pre className="bg-white/60 p-4 rounded-xl text-xs font-mono text-rose-800 overflow-auto max-h-48 border border-rose-100">
          {errorMessage}
        </pre>
        <Link
          href="/system"
          className="inline-flex mt-6 px-6 py-3.5 bg-rose-600 text-white rounded-xl font-bold uppercase text-xs tracking-widest shadow-xl shadow-rose-600/20 hover:bg-rose-700 transition-all"
        >
          Попробовать обновить
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary-dark tracking-tighter uppercase mb-1.5">
            Обзор системы
          </h1>
          <p className="text-gray-500 font-medium text-sm">
            Добро пожаловать в панель управления IPEQ Architecture
          </p>
        </div>
        <div className="inline-flex items-center gap-3 self-start md:self-auto bg-white py-2.5 px-4 rounded-xl border border-gray-100 shadow-sm">
          <Clock className="text-primary-base flex-shrink-0" size={16} />
          <span className="text-xs font-bold text-primary-dark uppercase tracking-widest">
            {new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <StatCard
          title="Всего проектов"
          value={stats.projects}
          icon={<Briefcase size={22} />}
          trend="Портфолио"
          color="emerald"
          href="/system/projects"
        />
        <StatCard
          title="Активных услуг"
          value={stats.services}
          icon={<Settings size={22} />}
          trend="Сервисы"
          color="blue"
          href="/system/services"
        />
        <StatCard
          title="Категорий"
          value={stats.categories}
          icon={<FolderTree size={22} />}
          trend="Группировка"
          color="indigo"
          href="/system/categories"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-primary-dark rounded-[2rem] p-6 sm:p-8 md:p-10 text-white shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 md:mb-8">
          <h3 className="text-lg sm:text-xl md:text-2xl font-black uppercase tracking-tighter">
            Быстрые действия
          </h3>
          <div className="flex items-center gap-3 text-primary-base">
            <span className="w-8 h-[2px] bg-primary-base" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Управление</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <QuickAction
            href="/system/add-project"
            label="Добавить проект"
            icon={<PlusCircle size={20} />}
          />
          <QuickAction
            href="/system/content"
            label="Изменить контент"
            icon={<FileText size={20} />}
          />
          <QuickAction
            href="/system/services"
            label="Управление услугами"
            icon={<Settings size={20} />}
          />
        </div>
      </div>

      {/* Help block */}
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 md:p-10 border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex-1">
          <h3 className="text-lg sm:text-xl font-black text-primary-dark uppercase tracking-tight mb-2">
            Нужна помощь в наполнении?
          </h3>
          <p className="text-gray-500 font-medium leading-relaxed text-sm max-w-xl">
            Редактируйте текстовые блоки в разделе «Контент сайта» или добавляйте новые кейсы в «Проекты». Все изменения мгновенно появляются на сайте.
          </p>
        </div>
        <Link
          href="/system/add-project"
          className="inline-flex items-center justify-center gap-3 px-6 py-3.5 bg-primary-base text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all shadow-xl shadow-primary-base/20 self-start md:self-auto"
        >
          <PlusCircle size={18} />
          Начать работу
        </Link>
      </div>
    </div>
  );
}

const STAT_COLORS = {
  emerald: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-blue-50 text-blue-600',
  indigo: 'bg-indigo-50 text-indigo-600',
} as const;

function StatCard({
  title,
  value,
  icon,
  trend,
  color,
  href,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  trend: string;
  color: keyof typeof STAT_COLORS;
  href?: string;
}) {
  const inner = (
    <>
      <div className="flex justify-between items-start mb-5">
        <div className={`p-3 rounded-2xl ${STAT_COLORS[color]}`}>{icon}</div>
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">
          {trend}
        </span>
      </div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5">{title}</p>
      <p className="text-3xl sm:text-4xl font-black text-primary-dark tracking-tighter">{value}</p>
    </>
  );
  const cls =
    'block p-6 sm:p-7 rounded-[1.75rem] bg-white border border-gray-100 shadow-xl shadow-gray-200/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5';
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

function QuickAction({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 p-4 sm:p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-primary-base flex-shrink-0">{icon}</span>
        <span className="text-xs font-bold uppercase tracking-widest truncate">{label}</span>
      </div>
      <TrendingUp
        size={14}
        className="text-primary-base opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
      />
    </Link>
  );
}
