'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { getProjects, deleteProject } from '@/lib/actions/projects';
import { Plus, Edit, Trash2, ExternalLink, Search, Briefcase, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { EmptyState, LoadingState, useConfirm, useToast } from '@/components/admin/AdminUI';

export default function ProjectsList() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const toast = useToast();
  const confirm = useConfirm();

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    const res = await getProjects(1, 100);
    setProjects(res.projects);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleDelete = async (project: any) => {
    const ok = await confirm({
      title: 'Удалить проект?',
      description: `«${project.titleRu}» и все его изображения будут безвозвратно удалены.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!ok) return;

    const res = await deleteProject(project.id);
    if (res.success) {
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      toast.success('Проект удалён');
    } else {
      toast.error(res.error || 'Ошибка при удалении');
    }
  };

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.titleRu.toLowerCase().includes(q) ||
        (p.cityRu && p.cityRu.toLowerCase().includes(q))
    );
  }, [projects, search]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-start justify-between gap-4 mb-8 sm:mb-10 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary-dark tracking-tighter uppercase mb-1.5">
            Проекты
          </h1>
          <p className="text-gray-500 font-medium text-sm">
            Управление портфолио и кейсами{!isLoading && ` • ${projects.length}`}
          </p>
        </div>

        <Link
          href="/system/add-project"
          className="flex items-center gap-3 bg-primary-base text-white px-6 py-3.5 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all shadow-xl shadow-primary-base/20"
        >
          <Plus size={18} />
          Добавить проект
        </Link>
      </div>

      {/* Search */}
      {!isLoading && projects.length > 0 && (
        <div className="relative mb-6">
          <Search
            className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            size={18}
          />
          <input
            type="search"
            placeholder="Поиск по названию или городу..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-2xl pl-12 pr-12 py-3.5 text-primary-dark font-medium focus:outline-none focus:border-primary-base focus:ring-4 focus:ring-primary-base/10 transition shadow-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Очистить"
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* Projects list */}
      {isLoading ? (
        <LoadingState text="Загрузка проектов..." />
      ) : projects.length === 0 ? (
        <EmptyState
          title="Проектов пока нет"
          description="Создайте свой первый проект, чтобы он появился на сайте."
          icon={<Briefcase size={28} />}
          action={
            <Link
              href="/system/add-project"
              className="flex items-center gap-3 bg-primary-base text-white px-6 py-3.5 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all shadow-lg shadow-primary-base/20"
            >
              <Plus size={18} />
              Добавить проект
            </Link>
          }
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title="Ничего не найдено"
          description={`По запросу «${search}» проекты не найдены. Попробуйте изменить поиск.`}
          icon={<Search size={28} />}
          action={
            <button
              onClick={() => setSearch('')}
              className="flex items-center gap-3 bg-gray-100 text-gray-700 px-6 py-3.5 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-gray-200 transition-all"
            >
              Сбросить поиск
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
          <ul className="divide-y divide-gray-50">
            {filteredProjects.map((project) => (
              <li
                key={project.id}
                className="p-4 sm:p-5 md:p-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6 group hover:bg-gray-50/60 transition-colors"
              >
                {/* Image */}
                <div className="relative w-full sm:w-32 md:w-40 aspect-[4/3] rounded-xl overflow-hidden shadow-md flex-shrink-0 bg-gray-100">
                  <Image
                    src={project.coverImage}
                    alt={project.titleRu}
                    fill
                    sizes="(max-width: 640px) 100vw, 160px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="w-6 h-[1px] bg-primary-base" />
                    <p className="text-primary-base font-bold text-[10px] uppercase tracking-widest truncate">
                      {project.cityRu || '—'}
                    </p>
                  </div>
                  <h3 className="text-base sm:text-lg md:text-xl font-bold text-primary-dark uppercase tracking-tight truncate mb-2">
                    {project.titleRu}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      {project.category?.nameRu || 'Без категории'}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      ID {project.id.slice(-6)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                  <Link
                    href={`/projects/${project.id}`}
                    target="_blank"
                    aria-label="Открыть на сайте"
                    className="p-3 sm:p-3.5 rounded-xl bg-gray-50 text-gray-400 hover:text-primary-base hover:bg-primary-base/10 transition-all"
                  >
                    <ExternalLink size={18} />
                  </Link>
                  <Link
                    href={`/system/projects/edit/${project.id}`}
                    aria-label="Редактировать"
                    className="p-3 sm:p-3.5 rounded-xl bg-gray-50 text-gray-400 hover:text-primary-base hover:bg-primary-base/10 transition-all"
                  >
                    <Edit size={18} />
                  </Link>
                  <button
                    onClick={() => handleDelete(project)}
                    aria-label="Удалить"
                    className="p-3 sm:p-3.5 rounded-xl bg-gray-50 text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
