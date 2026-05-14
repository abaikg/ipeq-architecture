'use client';

import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { 
  MessageSquare, Search, Lightbulb, FileCheck, Hammer, CheckCircle2
} from 'lucide-react';

export default function WorkSteps({ settings }: { settings?: any }) {
  const t = useTranslations('WorkSteps');
  const locale = useLocale();

  const getLocalized = (field: string, fallbackKey: string) => {
    const key = `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
    return settings?.[key] || t(fallbackKey);
  };

  const STEPS = [
    { icon: MessageSquare, number: '01', title: getLocalized('step1Title', 'step1_title'), desc: getLocalized('step1Desc', 'step1_desc') },
    { icon: Search, number: '02', title: getLocalized('step2Title', 'step2_title'), desc: getLocalized('step2Desc', 'step2_desc') },
    { icon: Lightbulb, number: '03', title: getLocalized('step3Title', 'step3_title'), desc: getLocalized('step3Desc', 'step3_desc') },
    { icon: FileCheck, number: '04', title: getLocalized('step4Title', 'step4_title'), desc: getLocalized('step4Desc', 'step4_desc') },
    { icon: Hammer, number: '05', title: getLocalized('step5Title', 'step5_title'), desc: getLocalized('step5Desc', 'step5_desc') },
    { icon: CheckCircle2, number: '06', title: getLocalized('step6Title', 'step6_title'), desc: getLocalized('step6Desc', 'step6_desc') },
  ];

  return (
    <section id="work-steps" className="py-20 md:py-28 bg-[#17212b] relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `radial-gradient(circle at 25px 25px, #206946 1px, transparent 0)`,
        backgroundSize: '50px 50px'
      }} />

      <div className="max-w-[1440px] mx-auto container-padding relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 md:mb-20"
        >
          <div className="flex items-center gap-4 mb-6">
            <span className="w-10 h-[2px] bg-[#206946]" />
            <p className="text-[#206946] font-bold text-[10px] uppercase tracking-[0.4em]">{t('badge')}</p>
          </div>
          <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-white uppercase tracking-tighter leading-tight">
            {t('title')}
          </h2>
        </motion.div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="group relative border-b border-r border-white/5 p-8 md:p-10 hover:bg-white/5 transition-all duration-500"
              >
                {/* Step Number Background */}
                <div className="text-[60px] font-bold text-white/5 absolute top-4 right-6 leading-none select-none group-hover:text-[#206946]/10 transition-colors">
                  {step.number}
                </div>
                
                {/* Icon */}
                <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center mb-6 text-[#206946] group-hover:bg-[#206946] group-hover:text-white group-hover:border-[#206946] transition-all duration-500">
                  <Icon size={22} strokeWidth={1.5} />
                </div>

                {/* Step number badge */}
                <p className="text-[#206946] text-xs font-bold uppercase tracking-[0.3em] mb-3">{step.number}</p>
                
                {/* Title */}
                <h3 className="text-white font-bold text-lg md:text-xl uppercase tracking-tight mb-3 leading-none">
                  {step.title}
                </h3>
                
                {/* Description */}
                <p className="text-white/40 text-xs font-medium leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
