'use client';

import { motion } from 'framer-motion';

export default function Logo({ className = "", isScrolled = false }: { className?: string; isScrolled?: boolean }) {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Reverting to Original Blue Circle */}
        <circle cx="50" cy="50" r="48" fill="#24A1DE" />
        
        {/* Original Boomerang Shape */}
        <motion.path
          d="M74.5 76.5C68 79.5 54.5 76.5 44 68.5C33.5 60.5 31.5 48.5 44 28.5C48 22 55.5 18.5 56.5 22.5C57.5 26.5 50.5 35 48 45C45.5 55 49 61 60 70C68 75 72 76 74.5 76.5Z"
          fill="white"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}
