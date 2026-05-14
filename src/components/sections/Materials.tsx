'use client';

import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';

export default function Materials({ settings }: { settings?: any }) {
  const t = useTranslations('Services');
  const tm = useTranslations('Materials');
  const locale = useLocale();

  const getLocalized = (field: string, fallbackKey: string) => {
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return settings?.[key] || tm(fallbackKey);
  };

  const materialsList = [
    { 
      title: getLocalized('mat1Title', 'm1_title'), 
      desc: getLocalized('mat1Desc', 'm1_desc'), 
      img: settings?.mat1Image || "/images/materials/larch.png" 
    },
    { 
      title: getLocalized('mat2Title', 'm2_title'), 
      desc: getLocalized('mat2Desc', 'm2_desc'), 
      img: settings?.mat2Image || "/images/materials/stainless.png" 
    },
    { 
      title: getLocalized('mat3Title', 'm3_title'), 
      desc: getLocalized('mat3Desc', 'm3_desc'), 
      img: settings?.mat3Image || "/images/materials/galvanized.png" 
    },
    { 
      title: getLocalized('mat4Title', 'm4_title'), 
      desc: getLocalized('mat4Desc', 'm4_desc'), 
      img: settings?.mat4Image || "/images/materials/rope.png" 
    },
    { 
      title: getLocalized('mat5Title', 'm5_title'), 
      desc: getLocalized('mat5Desc', 'm5_desc'), 
      img: settings?.mat5Image || "/images/materials/hpl.png" 
    },
    { 
      title: getLocalized('mat6Title', 'm6_title'), 
      desc: getLocalized('mat6Desc', 'm6_desc'), 
      img: settings?.mat6Image || "/images/materials/rainbow.png" 
    }
  ];

  return (
    <section id="materials" className="py-16 md:py-24 bg-white relative z-10 border-b border-gray-100">
      <div className="max-w-[1440px] mx-auto container-padding">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between mb-12 md:mb-16">
            <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-primary-dark/90 tracking-tighter uppercase">{t('materials_title')}</h3>
            <Link href={`/${locale}#contact`} className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] hover:text-[#206946] transition-colors">
              {t('materials_more')}
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 md:gap-10">
            {materialsList.map((material, idx) => (
              <div key={idx} className="flex flex-col items-center text-center group">
                <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden mb-6 border border-gray-100 shadow-sm group-hover:shadow-xl transition-all duration-500 group-hover:scale-110">
                  <Image 
                    src={material.img} 
                    alt={material.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100px, 150px"
                  />
                  <div className="absolute inset-0 bg-primary-dark/0 group-hover:bg-primary-dark/10 transition-colors"></div>
                </div>
                <h4 className="text-[11px] md:text-xs font-bold text-primary-dark uppercase tracking-tight leading-tight mb-2 max-w-[120px] mx-auto group-hover:text-[#206946] transition-colors">
                  {material.title}
                </h4>
                <p className="text-[9px] md:text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed max-w-[140px] mx-auto opacity-70 group-hover:opacity-100 transition-opacity">
                  {material.desc}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
