'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { Link } from '@/i18n/routing';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[80dvh] flex items-center justify-center container-padding">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-10 shadow-xl shadow-red-500/10">
            <AlertCircle size={48} strokeWidth={1.5} />
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black text-primary-dark uppercase tracking-tighter mb-6">
            Что-то пошло не так
          </h1>
          <p className="text-gray-500 text-lg font-medium max-w-md mx-auto mb-12">
            Произошла ошибка при загрузке страницы. Пожалуйста, попробуйте обновить или вернитесь на главную.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => reset()}
              className="flex items-center gap-3 bg-primary-base text-white px-10 py-5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-primary-dark transition-all duration-500 shadow-xl shadow-primary-base/20"
            >
              <RefreshCw size={18} />
              Попробовать снова
            </button>
            <Link
              href="/"
              className="flex items-center gap-3 bg-gray-50 text-primary-dark px-10 py-5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-gray-100 transition-all duration-500"
            >
              <Home size={18} />
              На главную
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
