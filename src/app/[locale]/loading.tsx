'use client';

import { motion } from 'framer-motion';
import Logo from '@/components/ui/Logo';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ 
          duration: 0.5,
          repeat: Infinity,
          repeatType: "reverse"
        }}
        className="relative"
      >
        <Logo className="w-24 h-24" />
        
        {/* Animated pulse rings */}
        <motion.div
          animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-primary-base/20 -z-10"
        />
      </motion.div>
      
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 flex flex-col items-center"
      >
        <div className="w-48 h-[2px] bg-gray-100 rounded-full overflow-hidden relative">
          <motion.div
            animate={{ x: [-192, 192] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-y-0 w-1/2 bg-primary-base rounded-full shadow-[0_0_10px_rgba(36,161,222,0.5)]"
          />
        </div>
        <p className="mt-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em] animate-pulse">
          Loading
        </p>
      </motion.div>
    </div>
  );
}
