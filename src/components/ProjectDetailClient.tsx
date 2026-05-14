'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { ArrowLeft, ArrowUpRight, Phone, Mail, ChevronRight } from 'lucide-react';
import CallbackModal from './modals/CallbackModal';

interface Project {
  id: string;
  titleRu: string;
  titleEn?: string | null;
  titleKg?: string | null;
  descriptionRu: string;
  descriptionEn?: string | null;
  descriptionKg?: string | null;
  cityRu: string;
  cityEn?: string | null;
  cityKg?: string | null;
  coverImage: string;
  category: string;
  year?: string | null;
  images: { url: string }[];
}

interface NextProject {
  id: string;
  titleRu: string;
  titleEn?: string | null;
  titleKg?: string | null;
}

export default function ProjectDetailClient({
  project,
  locale,
  nextProject,
  allProjects = [],
  settings,
}: {
  project: Project;
  locale: string;
  nextProject: NextProject | null;
  allProjects?: { id: string; titleRu: string; titleEn?: string | null; titleKg?: string | null }[];
  settings?: any;
}) {
  const t = useTranslations('Projects');
  const [activeImg, setActiveImg] = useState(0);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);

  const getLocalized = (obj: any, field: string): string => {
    const ruValue = obj[`${field}Ru`];
    if (locale === 'en') {
      const enValue = obj[`${field}En`];
      return typeof enValue === 'string' && enValue ? enValue : (typeof ruValue === 'string' ? ruValue : '');
    }
    if (locale === 'kg') {
      const kgValue = obj[`${field}Kg`];
      return typeof kgValue === 'string' && kgValue ? kgValue : (typeof ruValue === 'string' ? ruValue : '');
    }
    return typeof ruValue === 'string' ? ruValue : '';
  };

  const title       = getLocalized(project, 'title');
  const city        = getLocalized(project, 'city');
  const description = getLocalized(project, 'description');
  const year        = project.year || 2024;

  // Gallery images: cover + additional
  const gallery = [
    { url: project.coverImage },
    ...project.images,
  ];

  return (
    <main className="bg-white min-h-screen pt-24 md:pt-32">

      {/* ── Top: title + breadcrumb ─────────────────────────────────────── */}
      <div className="max-w-[1440px] mx-auto container-padding mb-6 md:mb-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-2xl md:text-4xl font-bold text-primary-dark tracking-tight mb-3">
            {title}
          </h1>
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-gray-400 font-medium">
            <Link href={`/${locale}`} className="hover:text-[#206946] transition-colors">Главная</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href={`/${locale}#projects`} className="hover:text-[#206946] transition-colors">Проекты</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-primary-dark font-semibold">{title}</span>
          </nav>
        </motion.div>
      </div>

      {/* ── Cover image ─────────────────────────────────────────────────── */}
      <div className="max-w-[1440px] mx-auto container-padding mb-10 md:mb-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative w-full aspect-[21/9] md:aspect-[3/1] rounded-none overflow-hidden bg-gray-100"
        >
          <Image
            src={project.coverImage}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
      </div>

      {/* ── Two-column body ─────────────────────────────────────────────── */}
      <div className="max-w-[1440px] mx-auto container-padding pb-20">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">

          {/* ── LEFT SIDEBAR ─────────────────────────────────────────────── */}
          <aside className="lg:w-56 xl:w-64 shrink-0">
            {/* Category block */}
            <div className="border border-gray-100 rounded-sm mb-6">
              <button className="w-full flex items-center justify-between px-5 py-4 text-left">
                <span className="text-sm font-bold text-primary-dark uppercase tracking-tight">
                  {project.category}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-300 rotate-90" />
              </button>

              {/* List of related / all projects */}
              {allProjects.length > 0 && (
                <ul className="border-t border-gray-100">
                  {allProjects.map((p) => {
                    const pTitle = getLocalized(p, 'title');
                    const isActive = p.id === project.id;
                    return (
                      <li key={p.id}>
                        <Link
                          href={`/${locale}/projects/${p.id}`}
                          className={`block px-5 py-3 text-sm font-medium border-b border-gray-50 transition-colors ${
                            isActive
                              ? 'text-[#206946] font-bold'
                              : 'text-gray-600 hover:text-[#206946]'
                          }`}
                        >
                          {pTitle}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* CTA buttons */}
            <div className="space-y-3">
              <button
                onClick={() => setIsCallbackOpen(true)}
                className="flex items-center gap-3 w-full px-5 py-4 border border-gray-100 rounded-sm text-sm font-bold text-primary-dark hover:border-[#206946] hover:text-[#206946] transition-all"
              >
                <Phone className="w-4 h-4" />
                Заказать звонок
              </button>
              <Link
                href={`/${locale}#contact`}
                className="flex items-center gap-3 w-full px-5 py-4 border border-gray-100 rounded-sm text-sm font-bold text-primary-dark hover:border-[#206946] hover:text-[#206946] transition-all"
              >
                <Mail className="w-4 h-4" />
                Задать вопрос
              </Link>
            </div>
          </aside>

          {/* ── MAIN CONTENT ─────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* City / year info */}
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-[2px] bg-[#206946]" />
              <p className="text-[#206946] font-bold text-[11px] uppercase tracking-[0.3em]">
                {city}{city && ' · '}{year}г
              </p>
            </div>

            {/* Description */}
            {description && (
              <p className="text-base md:text-lg text-gray-600 font-medium leading-relaxed mb-10 max-w-2xl">
                {description}
              </p>
            )}

            {/* Gallery section */}
            {gallery.length > 0 && (
              <div className="mb-12">
                <h2 className="text-xl font-bold text-primary-dark uppercase tracking-tight mb-6">
                  Фотогалерея
                </h2>

                {/* Main preview */}
                <div className="relative w-full aspect-[16/9] bg-gray-100 overflow-hidden mb-3 rounded-sm">
                  <Image
                    src={gallery[activeImg].url}
                    alt={`gallery-${activeImg}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 75vw"
                    className="object-cover transition-opacity duration-500"
                    priority={activeImg === 0}
                  />
                </div>

                {/* Dots */}
                {gallery.length > 1 && (
                  <div className="flex items-center justify-center gap-2 mb-5">
                    {gallery.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(i)}
                        className={`transition-all duration-300 rounded-full ${
                          i === activeImg
                            ? 'w-6 h-2 bg-[#206946]'
                            : 'w-2 h-2 bg-gray-200 hover:bg-gray-400'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Thumbnails */}
                {gallery.length > 1 && (
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                    {gallery.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(i)}
                        className={`relative aspect-square overflow-hidden rounded-sm border-2 transition-all ${
                          i === activeImg ? 'border-[#206946]' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <Image src={img.url} alt={`thumb-${i}`} fill sizes="120px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Next project */}
            {nextProject && (
              <div className="pt-10 border-t border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                  {t('next_project')}
                </p>
                <Link
                  href={`/${locale}/projects/${nextProject.id}`}
                  className="group inline-flex items-center gap-4 text-xl md:text-3xl font-bold text-primary-dark hover:text-[#206946] uppercase tracking-tight transition-colors"
                >
                  {getLocalized(nextProject, 'title')}
                  <div className="w-10 h-10 rounded-full bg-[#206946] text-white flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <CallbackModal
        isOpen={isCallbackOpen}
        onClose={() => setIsCallbackOpen(false)}
        settings={settings}
      />
    </main>
  );
}
