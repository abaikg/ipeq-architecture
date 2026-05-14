'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  const t = useTranslations('NotFound');

  return (
    <div className="min-h-[80dvh] flex items-center justify-center container-padding">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-[12rem] md:text-[18rem] font-black text-gray-50 leading-none select-none">
            404
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-primary-dark uppercase tracking-tighter -mt-12 md:-mt-20 mb-8">
            {t('title')}
          </h1>
          <p className="text-gray-500 text-lg md:text-xl font-medium max-w-md mx-auto mb-12">
            {t('description')}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-3 bg-primary-base text-white px-10 py-5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-primary-dark transition-all duration-500 shadow-xl shadow-primary-base/20"
            >
              <Home size={18} />
              {t('go_home')}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
