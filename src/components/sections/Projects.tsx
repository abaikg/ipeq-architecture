'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ArrowUpRight } from 'lucide-react';
import { getProjects } from '@/lib/actions/projects';
import Image from 'next/image';

interface Project {
  id: string;
  titleRu: string;
  titleEn: string | null;
  titleKg: string | null;
  descriptionRu: string;
  descriptionEn: string | null;
  descriptionKg: string | null;
  cityRu: string;
  cityEn: string | null;
  cityKg: string | null;
  coverImage: string;
}

export default function Projects({ initialData, settings }: { initialData?: { projects: any[], totalPages: number, total: number }, settings?: any }) {
  const t = useTranslations('Projects');
  const locale = useLocale();
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState<any[]>(initialData?.projects ?? []);
  const [totalPages, setTotalPages] = useState(initialData?.totalPages ?? 1);
  const [isLoading, setIsLoading] = useState(false);

  const getLocalized = (obj: any, field: string, fallback: string = '') => {
    if (!obj) return fallback;
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return obj[key] || obj[`${field}Ru`] || fallback;
  };

  const title = getLocalized(settings, 'projectsSub', t('title'));
  const badge = getLocalized(settings, 'projectsTitle', t('badge') || 'Portfolio');

  const handlePageChange = async (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    
    setIsLoading(true);
    setCurrentPage(newPage);
    
    const section = document.getElementById('projects');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    try {
      const result = await getProjects(newPage, 6);
      setProjects(result.projects);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error('Failed to fetch page:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="projects" className="section-padding bg-white relative">
      <div className="max-w-[1440px] mx-auto container-padding">
        
        <div className="flex items-end justify-between mb-12 md:mb-16">
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-xl md:text-2xl lg:text-3xl font-bold text-primary-dark uppercase tracking-tight"
          >
            {title}
          </motion.h2>
          
          <Link 
            href={`/${locale}#projects`} 
            className="text-[10px] font-bold text-gray-400 hover:text-primary-base uppercase tracking-[0.2em] transition-colors"
          >
            {t('all_projects')}
          </Link>
        </div>

        <div className="relative min-h-[400px]">
          {isLoading && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-sm">
              <div className="w-12 h-12 border-4 border-primary-base/20 border-t-primary-base rounded-full animate-spin" />
            </div>
          )}

          {projects.length === 0 ? (
            <div className="text-center py-20 text-gray-400 font-bold uppercase text-xs tracking-widest">
              {t('empty')}
            </div>
          ) : (
            <div className={`transition-opacity duration-500 ${isLoading ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
              {/* Mosaic: 4-col grid, alternating wide cards (positions 0 and 5 span 2 cols) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {projects.slice(0, 6).map((project, idx) => {
                  const pTitle = getLocalized(project, 'title');
                  const pCity = getLocalized(project, 'city');
                  const year = project.year || '2024';
                  // Row 1 left (idx 0) and row 2 right (idx 5) are the wide ones
                  const isWide = idx === 0 || idx === 5;

                  return (
                    <motion.div
                      key={`${project.id}-${currentPage}-${idx}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-50px' }}
                      transition={{ duration: 0.5, delay: idx * 0.06 }}
                      className={`group relative overflow-hidden bg-gray-100 md:h-[240px] lg:h-[300px] xl:h-[340px] ${
                        isWide
                          ? 'sm:col-span-2 aspect-[16/10] md:aspect-auto'
                          : 'aspect-square md:aspect-auto'
                      }`}
                    >
                      <Link href={`/projects/${project.id}`} className="absolute inset-0 block">
                        <Image
                          src={project.coverImage}
                          alt={String(pTitle)}
                          fill
                          sizes={
                            isWide
                              ? '(max-width: 640px) 100vw, (max-width: 768px) 100vw, 50vw'
                              : '(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw'
                          }
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          priority={idx === 0}
                        />
                        {/* Bottom gradient for legibility */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                        {/* Text overlay (no plaque — clean) */}
                        <div className="absolute inset-x-5 sm:inset-x-6 bottom-5 sm:bottom-6 space-y-1.5">
                          <p className="text-[11px] sm:text-xs font-semibold text-white/85 tracking-wide">
                            {pCity}
                            {pCity && ', '}
                            {year}г
                          </p>
                          <h3
                            className={`font-bold text-white uppercase tracking-tight leading-[1.15] ${
                              isWide
                                ? 'text-lg sm:text-xl md:text-2xl'
                                : 'text-sm sm:text-base md:text-lg'
                            }`}
                          >
                            {pTitle}
                          </h3>
                        </div>

                        {/* Hover arrow */}
                        <div className="absolute top-4 right-4 w-9 h-9 bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
                          <ArrowUpRight className="w-4 h-4 text-white" />
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>


        {/* Pagination UI — responsive (collapses on small screens) */}
        {totalPages > 1 && (() => {
          const getVisiblePages = () => {
            if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
            const pages: (number | string)[] = [1];
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            if (start > 2) pages.push('...');
            for (let p = start; p <= end; p++) pages.push(p);
            if (end < totalPages - 1) pages.push('...');
            pages.push(totalPages);
            return pages;
          };

          return (
            <nav
              aria-label="Pagination"
              className="mt-12 md:mt-16 flex items-center justify-center gap-2 sm:gap-3 md:gap-4 flex-wrap"
            >
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || isLoading}
                aria-label="Предыдущая страница"
                className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 border border-gray-200 flex items-center justify-center text-primary-dark hover:bg-[#206946] hover:text-white hover:border-[#206946] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-primary-dark transition-all duration-300"
              >
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 rotate-[225deg]" />
              </button>

              <div className="flex items-center gap-1 sm:gap-2">
                {getVisiblePages().map((page, idx) =>
                  typeof page === 'string' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="w-7 sm:w-9 text-center text-gray-400 text-xs font-bold select-none"
                      aria-hidden
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      disabled={isLoading}
                      aria-current={currentPage === page ? 'page' : undefined}
                      aria-label={`Страница ${page}`}
                      className={`w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 text-[11px] sm:text-xs font-bold transition-all duration-300 ${
                        currentPage === page
                          ? 'bg-primary-dark text-white shadow-xl'
                          : 'text-gray-400 hover:text-primary-dark hover:bg-gray-50'
                      }`}
                    >
                      {String(page).padStart(2, '0')}
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || isLoading}
                aria-label="Следующая страница"
                className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 border border-gray-200 flex items-center justify-center text-primary-dark hover:bg-[#206946] hover:text-white hover:border-[#206946] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-primary-dark transition-all duration-300"
              >
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 rotate-45" />
              </button>
            </nav>
          );
        })()}
      </div>
    </section>
  );
}
