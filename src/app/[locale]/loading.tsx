'use client';

import { motion } from 'framer-motion';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050805]">

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-16 h-16 mb-8"
      >
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <circle cx="50" cy="50" r="48" fill="#24A1DE" />
          <motion.path
            d="M74.5 76.5C68 79.5 54.5 76.5 44 68.5C33.5 60.5 31.5 48.5 44 28.5C48 22 55.5 18.5 56.5 22.5C57.5 26.5 50.5 35 48 45C45.5 55 49 61 60 70C68 75 72 76 74.5 76.5Z"
            fill="white"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: 'easeInOut', delay: 0.3 }}
          />
        </svg>
      </motion.div>

      {/* Wordmark */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex flex-col items-center gap-1 mb-10"
      >
        <span className="text-white text-[22px] font-black uppercase tracking-[0.35em]">
          IPEQ
        </span>
        <span className="text-[#206946] text-[9px] font-bold uppercase tracking-[0.5em]">
          Architecture
        </span>
      </motion.div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="w-40 h-[1px] bg-white/10 relative overflow-hidden"
      >
        <motion.div
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-y-0 w-1/2 bg-[#206946]"
          style={{ boxShadow: '0 0 12px #206946' }}
        />
      </motion.div>

    </div>
  );
}
