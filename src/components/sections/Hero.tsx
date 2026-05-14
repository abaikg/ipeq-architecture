'use client';

import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, Star, ShieldCheck, Trophy } from 'lucide-react';
import Image from 'next/image';

export default function Hero({ settings }: { settings?: any }) {
  const t = useTranslations('Hero');
  const locale = useLocale();

  const getLocalized = (field: string, fallbackKey?: string, defaultVal: string = '') => {
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    if (settings?.[key]) return settings[key];
    
    if (fallbackKey) {
      const hasKey = t.raw(fallbackKey) !== undefined;
      if (hasKey) {
        return t(fallbackKey);
      }
      return defaultVal;
    }
    return defaultVal;
  };

  const title = getLocalized('heroTitle', 'title');
  const sub = getLocalized('heroSub', 'subtitle');
  const badge = getLocalized('badge', undefined, 'Premium Studio');
  const standardLabel = getLocalized('standardLabel', 'standard_label');
  const standardText = getLocalized('standardText', 'standard_text');
  const projectsCount = settings?.projectsCount || '100+';

  return (
    <section className="relative pt-[150px] md:pt-[210px] pb-24 md:pb-32 overflow-hidden bg-black">
      
      {/* Dynamic Background Image */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <Image 
          src={settings?.heroImage || "/images/hero-new.png"} 
          alt="Luxury Landscape" 
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        {/* Soft gradient from left to right for text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent pointer-events-none"></div>
      </div>

      <div className="max-w-[1440px] mx-auto container-padding relative z-10 w-full mt-8 md:mt-10">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10"
          >
            <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-white leading-[1.1] tracking-tight mb-5 drop-shadow-lg uppercase">
              {title}
            </h1>

            <p className="text-[10px] md:text-[13px] text-white max-w-xl leading-relaxed font-medium mb-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              {sub}
            </p>

            <button
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-transparent border-2 border-white hover:bg-white hover:text-primary-dark text-white px-6 py-3 rounded-none font-extrabold text-xs transition-all duration-300 shadow-lg"
            >
              {t('cta')}
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
