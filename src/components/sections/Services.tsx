'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Trees, PencilRuler, Layout, Home, Building2, 
  ArrowUpRight, Sparkles, ShieldCheck, ClipboardCheck, X
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

function LucideIconByName(name?: string) {
  if (!name) return null;
  return (LucideIcons as any)[name] ?? null;
}

export default function Services({ initialServices, settings }: { initialServices?: any[], settings?: any }) {
  const t = useTranslations('Services');
  const locale = useLocale();
  const [selectedService, setSelectedService] = useState<any>(null);

  const getLocalized = (obj: any, field: string, fallback: string = '') => {
    if (!obj) return fallback;
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return obj[key] || obj[`${field}Ru`] || fallback;
  };

  const title = getLocalized(settings, 'servicesSub', t('title'));
  const badge = getLocalized(settings, 'servicesTitle', t('badge'));

  // If `initialServices` provided (from server), map them to the card shape used below.
  const serviceCategories = (initialServices && initialServices.length > 0)
    ? initialServices.map((s: any) => ({
        id: s.id,
        title: s.titleRu || s.title || s.titleEn || s.titleKg || 'Услуга',
        desc: (s.descRu || s.desc || s.descEn || s.descKg) || '',
        items: (s.detailsRu || s.details || s.detailsEn || s.detailsKg || '').split('\n').filter(Boolean),
        icon: (LucideIconByName(s.iconName) || Trees) as any,
        image: s.imageUrl || s.image || '/images/services/urban.png',
        raw: s,
      }))
    : [
      {
        id: 'cat1',
        title: t('cat1'),
        desc: t('cat1_desc'),
        items: t('cat1_items').split('\n'),
        icon: Trees,
        image: '/images/services/urban.png'
      },
      {
        id: 'cat2',
        title: t('cat2'),
        desc: t('cat2_desc'),
        items: t('cat2_items').split('\n'),
        icon: PencilRuler,
        image: '/images/services/landscape.png'
      },
      {
        id: 'cat3',
        title: t('cat3'),
        desc: t('cat3_desc'),
        items: t('cat3_items').split('\n'),
        icon: Layout,
        image: '/images/services/design.png'
      },
      {
        id: 'cat4',
        title: t('cat4'),
        desc: t('cat4_desc'),
        items: t('cat4_items').split('\n'),
        icon: ClipboardCheck,
        image: '/images/services/realization.png'
      },
      {
        id: 'cat5',
        title: t('cat5'),
        desc: t('cat5_desc'),
        items: t('cat5_items').split('\n'),
        icon: Building2,
        image: '/images/services/hotel.png'
      }
    ];

  return (
    <section id="services" className={`py-16 md:py-24 bg-white relative transition-all duration-300 ${selectedService ? 'z-[150]' : 'z-10'} border-b border-gray-100`}>
      <div className="max-w-[1440px] mx-auto container-padding">
        
        {/* Header */}
        <div className="mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3 mb-6"
          >
            <span className="w-10 h-[2px] bg-[#206946]"></span>
            <p className="text-[#206946] font-bold text-[9px] uppercase tracking-[0.3em]">{badge}</p>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl lg:text-2xl font-bold uppercase tracking-tight text-primary-dark"
          >
            {title}
          </motion.h2>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-24">
          {serviceCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => setSelectedService(cat)}
                className="group bg-white border border-gray-100 hover:border-[#206946]/20 hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col h-full cursor-pointer"
              >
                {/* Card Image */}
                <div className="relative h-48 overflow-hidden">
                  <Image 
                    src={cat.image} 
                    alt={cat.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-6 left-8">
                    <div className="w-10 h-10 bg-white flex items-center justify-center text-[#206946] shadow-lg group-hover:bg-[#206946] group-hover:text-white transition-all duration-500">
                      <Icon size={20} strokeWidth={1.5} />
                    </div>
                  </div>
                </div>

                <div className="p-8 md:p-10 flex flex-col flex-grow">
                  <h3 className="text-sm md:text-base font-bold text-primary-dark uppercase tracking-tight mb-4 leading-tight group-hover:text-[#206946] transition-colors">
                    {cat.title}
                  </h3>
                  
                  <p className="text-[11px] md:text-xs text-gray-400 font-medium leading-relaxed mb-6">
                    {cat.desc}
                  </p>
                  
                  <ul className="space-y-3 mb-8">
                    {cat.items.map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-[11px] md:text-xs text-gray-500 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#206946]/30 mt-1.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-300 group-hover:text-[#206946] transition-colors">
                    {t('more')}
                    <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Detailed Service Modal */}
        <AnimatePresence>
          {selectedService && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedService(null)}
                className="absolute inset-0 bg-primary-dark/80 backdrop-blur-xl"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 40 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative w-full max-w-6xl bg-white overflow-hidden shadow-2xl z-10 flex flex-col md:flex-row max-h-[90vh]"
              >
                {/* Close Button */}
                <button 
                  onClick={() => setSelectedService(null)}
                  className="absolute top-6 right-6 z-30 w-12 h-12 bg-white/80 hover:bg-white backdrop-blur-md flex items-center justify-center transition-all text-primary-dark shadow-lg hover:scale-110 active:scale-95 group"
                >
                  <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                </button>

                {/* Left Side: Image */}
                <div className="w-full md:w-[45%] relative h-72 md:h-auto bg-gray-50 overflow-hidden">
                  <Image 
                    src={selectedService.image} 
                    alt={selectedService.title} 
                    fill 
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                </div>

                {/* Right Side: Content */}
                <div className="w-full md:w-[55%] p-8 md:p-16 lg:p-20 overflow-y-auto custom-scrollbar flex flex-col">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="flex items-center gap-4 mb-8">
                      <span className="w-12 h-[2px] bg-[#206946]"></span>
                      <p className="text-[#206946] font-bold text-[11px] uppercase tracking-[0.4em]">
                        Услуги
                      </p>
                    </div>

                    <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-primary-dark uppercase tracking-tighter leading-[0.9] mb-10">
                      {selectedService.title}
                    </h2>

                    <div className="space-y-8">
                      <p className="text-lg md:text-xl text-primary-dark font-bold leading-tight tracking-tight border-l-4 border-[#206946] pl-6 py-1">
                        {selectedService.desc}
                      </p>
                      
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-[#206946]">Что мы предлагаем:</h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {selectedService.items.map((item: string, i: number) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-gray-600 font-medium">
                              <span className="w-2 h-2 rounded-full bg-[#206946] mt-1.5 shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-16 flex flex-col sm:flex-row gap-4">
                      <Link 
                        href={`/${locale}#contact`}
                        onClick={() => setSelectedService(null)}
                        className="inline-flex items-center justify-center gap-3 bg-[#206946] text-white px-10 py-6 font-bold uppercase text-[11px] tracking-widest hover:bg-primary-dark transition-all shadow-xl shadow-[#206946]/20 hover:-translate-y-1 active:translate-y-0"
                      >
                        Заказать расчет
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Formats of Work */}
        <div className="pt-20 border-t border-gray-100">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3 mb-12"
          >
            <span className="w-10 h-[2px] bg-[#206946]"></span>
            <h3 className="text-lg md:text-xl font-bold text-primary-dark uppercase tracking-tight">{t('formats_title')}</h3>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="group p-10 bg-[#17212b] text-white overflow-hidden relative"
            >
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/10 flex items-center justify-center mb-6">
                  <ShieldCheck size={24} className="text-[#206946]" />
                </div>
                <h4 className="text-xl font-bold mb-4 uppercase tracking-tight">{t('classic')}</h4>
                <p className="text-sm text-gray-400 font-medium leading-relaxed max-w-xs">
                  {t('classic_desc')}
                </p>
              </div>
              <Sparkles className="absolute -bottom-10 -right-10 w-40 h-40 text-white/5 rotate-12 group-hover:scale-110 transition-transform duration-700" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="group p-10 bg-white border border-gray-100 hover:border-[#206946] transition-all duration-500 relative overflow-hidden"
            >
              <div className="relative z-10">
                <div className="w-12 h-12 bg-[#206946]/10 flex items-center justify-center mb-6">
                  <Sparkles size={24} className="text-[#206946]" />
                </div>
                <h4 className="text-xl font-bold mb-4 uppercase tracking-tight text-primary-dark">{t('original')}</h4>
                <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-xs">
                  {t('original_desc')}
                </p>
              </div>
              <div className="absolute top-0 right-0 p-10">
                <ArrowUpRight className="w-8 h-8 text-gray-100 group-hover:text-[#206946]/20 transition-colors" />
              </div>
            </motion.div>
          </div>
        </div>

      </div>
    </section>
  );
}
