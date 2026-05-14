'use client';

import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { 
  Layers, Clock, Compass, Palette, Fingerprint
} from 'lucide-react';

export default function Advantages({ settings }: { settings?: any }) {
  const t = useTranslations('Advantages');
  const locale = useLocale();

  const getLocalized = (field: string, fallbackKey: string) => {
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return settings?.[key] || t(fallbackKey);
  };

  const ADVANTAGES = [
    { 
      icon: Layers, 
      title: getLocalized('adv1Title', 'adv1_title'),
      desc: getLocalized('adv1Desc', 'adv1_desc')
    },
    { 
      icon: Clock, 
      title: getLocalized('adv2Title', 'adv2_title'),
      desc: getLocalized('adv2Desc', 'adv2_desc')
    },
    { 
      icon: Compass, 
      title: getLocalized('adv3Title', 'adv3_title'),
      desc: getLocalized('adv3Desc', 'adv3_desc')
    },
    { 
      icon: Palette, 
      title: getLocalized('adv4Title', 'adv4_title'),
      desc: getLocalized('adv4Desc', 'adv4_desc')
    },
    { 
      icon: Fingerprint, 
      title: getLocalized('adv5Title', 'adv5_title'),
      desc: getLocalized('adv5Desc', 'adv5_desc')
    },
  ];

  return (
    <section id="advantages" className="py-16 md:py-28 bg-white relative">
      <div className="max-w-[1440px] mx-auto container-padding">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 md:mb-20 flex flex-col md:flex-row md:items-end md:justify-between gap-8"
        >
          <div>
            <div className="flex items-center gap-4 mb-4 md:mb-6">
              <span className="w-10 h-[2px] bg-[#206946]" />
              <p className="text-[#206946] font-bold text-[10px] uppercase tracking-[0.4em]">{t('badge')}</p>
            </div>
            <h2 className="text-xl md:text-xl lg:text-2xl font-bold text-[#17212b] uppercase tracking-tighter leading-tight whitespace-pre-line">
              {t('title')}
            </h2>
          </div>
          <p className="text-gray-400 font-medium text-sm max-w-sm leading-relaxed">
            {t('desc')}
          </p>
        </motion.div>

        {/* Advantages List */}
        <div className="space-y-0 border-t border-gray-100">
          {ADVANTAGES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.5 }}
                className="group border-b border-gray-100 hover:border-[#206946]/30 transition-all duration-300 cursor-default py-6 md:py-10"
              >
                {/* MOBILE: stacked card. DESKTOP: horizontal row. */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-10">

                  {/* Top meta row (mobile only): number + icon */}
                  <div className="flex items-center justify-between md:contents">
                    <span className="text-[11px] font-bold text-gray-300 uppercase tracking-[0.25em] group-hover:text-[#206946] transition-colors md:text-xs md:tracking-widest md:min-w-[2rem] md:text-gray-200">
                      0{idx + 1}
                    </span>

                    <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-50 border border-gray-100 flex items-center justify-center text-[#206946] group-hover:bg-[#206946] group-hover:text-white group-hover:border-[#206946] transition-all duration-500 shrink-0 md:order-3">
                      <Icon className="w-[18px] h-[18px] md:w-5 md:h-5" strokeWidth={1.5} />
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-base sm:text-lg md:text-xl font-bold text-[#17212b] uppercase tracking-tight md:min-w-[280px] group-hover:text-[#206946] transition-colors leading-tight md:order-2">
                    {item.title}
                  </h3>

                  {/* Description + desktop divider */}
                  <div className="flex flex-col md:flex-row md:items-center flex-1 md:gap-10 md:order-4">
                    <div className="hidden md:block h-[1px] flex-1 bg-gray-100 group-hover:bg-[#206946]/20 transition-colors" />
                    <p className="text-gray-500 text-xs md:text-xs font-medium leading-relaxed md:max-w-sm md:text-gray-400">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
