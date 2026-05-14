'use client';

import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';

export default function About({ settings }: { settings?: any }) {
  const t = useTranslations('About');
  const locale = useLocale();

  const getLocalized = (field: string, fallback: string) => {
    if (!settings) return fallback;
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return settings[key] || settings[`${field}Ru`] || fallback;
  };

  const title = getLocalized('aboutTitle', t('title'));
  const description = getLocalized('aboutDesc', t('description'));

  return (
    <section id="about" className="relative w-full min-h-[500px] md:min-h-[600px] flex items-center overflow-hidden bg-[#ffffff]">
      
      {/* Full Width Background Image */}
      <div className="absolute inset-0 w-full h-full z-0">
        <Image 
          src={settings?.aboutImage || "/images/about-workshop.png"} 
          alt="Workshop" 
          fill
          className="object-cover object-right"
          sizes="100vw"
        />
        {/* Responsive Gradient Overlay: Solid on mobile, fading left-to-right on desktop */}
        <div className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-white via-white/95 to-white/40 md:to-transparent"></div>
      </div>

      <div className="max-w-[1440px] mx-auto container-padding relative z-10 w-full py-16 md:py-24">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-primary-dark mb-8 md:mb-10 tracking-tight uppercase">
              {title}
            </h2>
            
            <div className="space-y-6 text-xs md:text-sm font-medium text-primary-dark/95 leading-relaxed max-w-xl whitespace-pre-line">
                <p>
                  {description || 'IPEQ — компания полного цикла, специализирующаяся на благоустройстве территорий и создании функциональных пространств.'}
                </p>
              </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
