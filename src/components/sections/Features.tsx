'use client';

import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { DynamicIcon } from '@/components/ui/DynamicIcon';

export default function Features({ settings }: { settings?: any }) {
  const locale = useLocale();
  const t = useTranslations('Features');

  const getLocalized = (field: string, fallbackKey: string) => {
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return settings?.[key] || t(fallbackKey);
  };

  const featureCards = [
    {
      title: getLocalized('feat1Title', 'turnkey'),
      desc: getLocalized('feat1Desc', 'turnkey_desc'),
      icon: settings?.feat1Icon ?? 'PenTool',
    },
    {
      title: getLocalized('feat2Title', 'experience'),
      desc: getLocalized('feat2Desc', 'experience_desc'),
      icon: settings?.feat2Icon ?? 'Award',
    },
    {
      title: getLocalized('feat3Title', 'quality'),
      desc: getLocalized('feat3Desc', 'quality_desc'),
      icon: settings?.feat3Icon ?? 'ShieldCheck',
    },
    {
      title: getLocalized('feat4Title', 'approach'),
      desc: getLocalized('feat4Desc', 'approach_desc'),
      icon: settings?.feat4Icon ?? 'HeartHandshake',
    },
    {
      title: getLocalized('feat5Title', 'guarantee'),
      desc: getLocalized('feat5Desc', 'guarantee_desc'),
      icon: settings?.feat5Icon ?? 'Star',
    },
  ];

  return (
    <section id="values" className="py-10 md:py-14 bg-white relative z-20 border-b border-gray-100">
      <div className="max-w-[1440px] mx-auto container-padding">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-12 text-left">
          {featureCards.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              className="group flex flex-col items-start"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mb-4 bg-transparent border border-gray-200 text-[#8B6343] transition-colors group-hover:border-[#8B6343] group-hover:bg-[#8B6343]/5">
                <DynamicIcon name={feature.icon} size={24} strokeWidth={1.5} />
              </div>
              <h3 className="whitespace-pre-line text-xs sm:text-sm font-bold mb-2 text-primary-dark tracking-tight leading-tight">
                {feature.title}
              </h3>
              <p className="text-[10px] sm:text-xs leading-relaxed text-gray-500 font-medium pr-2">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
