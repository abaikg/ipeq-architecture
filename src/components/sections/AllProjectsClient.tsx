'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { ArrowUpRight, ArrowLeft } from 'lucide-react';
import { getProjects } from '@/lib/actions/projects';

interface Props {
  initialProjects: any[];
  initialTotal: number;
  initialTotalPages: number;
  categories: any[];
  settings: any;
  locale: string;
}

export default function AllProjectsClient({
  initialProjects,
  initialTotal,
  initialTotalPages,
  categories,
  settings,
  locale,
}: Props) {
  const [projects, setProjects] = useState(initialProjects);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);

  const getLocalized = (obj: any, field: string, fallback = '') => {
    if (!obj) return fallback;
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return obj[key] || obj[`${field}Ru`] || fallback;
  };

  const fetchProjects = async (page: number, categoryId: string) => {
    setIsLoading(true);
    try {
      const result = await getProjects(page, 12, categoryId === 'all' ? undefined : categoryId);
      setProjects(result.projects);
      setTotal(result.total);
      setTotalPages(result.totalPages);
      setCurrentPage(page);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategory = (id: string) => {
    setActiveCategory(id);
    fetchProjects(1, id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePage = (page: number) => {
    fetchProjects(page, activeCategory);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="bg-white min-h-screen">

      {/* Hero header */}
      <div className="bg-[#050805] pt-32 pb-16">
        <div className="max-w-[1440px] mx-auto container-padding">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/40 hover:text-white text-[11px] font-bold uppercase tracking-widest transition-colors mb-8"
          >
            <ArrowLeft size={14} />
            На главную
          </Link>

          <div className="flex items-center gap-4 mb-4">
            <span className="w-10 h-[2px] bg-[#206946]" />
            <p className="text-[#206946] font-bold text-[10px] uppercase tracking-[0.4em]">Portfolio</p>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter">
            {getLocalized(settings, 'projectsSub') || 'Все проекты'}
          </h1>
          <p className="text-white/40 text-sm font-medium mt-3">
            {total} {total === 1 ? 'проект' : total < 5 ? 'проекта' : 'проектов'}
          </p>
        </div>
      </div>

      {/* Category filter */}
      <div className="border-b border-gray-100 sticky top-0 bg-white z-10 shadow-sm">
        <div className="max-w-[1440px] mx-auto container-padding">
          <div className="flex items-center gap-1 overflow-x-auto py-4 scrollbar-none">
            <button
              onClick={() => handleCategory('all')}
              className={`shrink-0 px-5 py-2 text-[11px] font-black uppercase tracking-widest transition-all ${
                activeCategory === 'all'
                  ? 'bg-[#206946] text-white'
                  : 'text-gray-400 hover:text-[#206946] hover:bg-gray-50'
              }`}
            >
              Все
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategory(cat.id)}
                className={`shrink-0 px-5 py-2 text-[11px] font-black uppercase tracking-widest transition-all ${
                  activeCategory === cat.id
                    ? 'bg-[#206946] text-white'
                    : 'text-gray-400 hover:text-[#206946] hover:bg-gray-50'
                }`}
              >
                {getLocalized(cat, 'name')}
                <span className="ml-2 opacity-50">{cat._count?.projects ?? ''}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Projects grid */}
      <div className="max-w-[1440px] mx-auto container-padding py-14">
        <div className="relative min-h-[400px]">
          {isLoading && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70">
              <div className="w-10 h-10 border-4 border-[#206946]/20 border-t-[#206946] rounded-full animate-spin" />
            </div>
          )}

          <AnimatePresence mode="wait">
            {projects.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-24 text-gray-400 font-bold uppercase text-xs tracking-widest"
              >
                Проекты не найдены
              </motion.div>
            ) : (
              <motion.div
                key={`${activeCategory}-${currentPage}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity ${
                  isLoading ? 'opacity-30 pointer-events-none' : 'opacity-100'
                }`}
              >
                {projects.map((project, idx) => {
                  const pTitle = getLocalized(project, 'title');
                  const pCity = getLocalized(project, 'city');
                  const year = project.year || '2024';
                  const catName = getLocalized(project.category, 'name');

                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.04 }}
                      className="group relative overflow-hidden bg-gray-100 aspect-[4/3]"
                    >
                      <Link href={`/projects/${project.id}`} className="absolute inset-0 block">
                        <Image
                          src={project.coverImage}
                          alt={String(pTitle)}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          priority={idx < 3}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        {/* Category tag */}
                        {catName && (
                          <div className="absolute top-4 left-4">
                            <span className="px-3 py-1 bg-[#206946] text-white text-[9px] font-black uppercase tracking-widest">
                              {catName}
                            </span>
                          </div>
                        )}

                        {/* Text */}
                        <div className="absolute inset-x-5 bottom-5 space-y-1.5">
                          <p className="text-[11px] font-semibold text-white/70 tracking-wide">
                            {pCity}{pCity && ' · '}{year}г
                          </p>
                          <div className="flex items-end justify-between gap-3">
                            <h3 className="text-base md:text-lg font-bold text-white uppercase tracking-tight leading-tight">
                              {pTitle}
                            </h3>
                            <div className="shrink-0 w-9 h-9 rounded-full bg-white/10 group-hover:bg-[#206946] flex items-center justify-center transition-colors">
                              <ArrowUpRight className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-14">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePage(page)}
                className={`w-10 h-10 text-sm font-bold transition-all ${
                  page === currentPage
                    ? 'bg-[#206946] text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
