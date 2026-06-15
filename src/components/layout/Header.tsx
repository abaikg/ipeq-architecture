'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Globe, Phone, ArrowUpRight, ChevronDown } from 'lucide-react';
import { InstagramIcon } from '../ui/InstagramIcon';
import CallbackModal from '../modals/CallbackModal';

export default function Header({ settings }: { settings?: any }) {
  const t = useTranslations('Navigation');
  const locale = useLocale();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);
  const phone = settings?.phone || '+996 (555) 000-000';

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHomePage = pathname === `/${locale}` || pathname === `/${locale}/` || pathname === '/';
  const displayScrolled = !isHomePage || isScrolled || isMobileMenuOpen;

  const navLinks = [
    { name: t('catalog'), href: `/${locale}#projects` },
    { name: t('services'), href: `/${locale}#services` },
    { name: t('about'), href: `/${locale}#about` },
    { name: t('contact'), href: `/${locale}#contact` },
  ];

  const toggleLocale = () => {
    const locales = ['ru', 'kg'];
    const currentIndex = locales.indexOf(locale);
    const nextIndex = (currentIndex + 1) % locales.length;
    const newLocale = locales[nextIndex];
    
    // Improved path replacement logic
    const pathParts = pathname.split('/');
    pathParts[1] = newLocale;
    const newPath = pathParts.join('/');
    window.location.href = newPath;
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
      displayScrolled 
        ? 'bg-white' 
        : 'bg-transparent'
    }`}>
      {/* Modern Fullscreen Mobile Menu - Moved to top for better z-index handling */}
      <AnimatePresence mode="wait">
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[105] bg-white lg:hidden overflow-y-auto overscroll-contain"
            style={{ minHeight: '100dvh' }}
          >
            <div className="flex flex-col min-h-[100dvh] px-5 sm:px-6 pt-24 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
              <nav className="flex flex-col gap-6">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-[clamp(2rem,9vw,3.25rem)] font-bold text-[#17212b] tracking-tight uppercase leading-[1.05] py-1"
                    >
                      {link.name}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mt-auto pt-16 space-y-10 pb-10">
                <div className="space-y-6">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Выберите язык</p>
                  <div className="flex flex-wrap gap-4">
                    {['ru', 'kg'].map((loc) => (
                      <button
                        key={loc}
                        onClick={() => {
                          const pathParts = pathname.split('/');
                          pathParts[1] = loc;
                          window.location.href = pathParts.join('/');
                        }}
                        className={`px-6 py-3 text-xs font-bold uppercase tracking-widest transition-all ${
                          locale === loc 
                            ? 'bg-[#17212b] text-white' 
                            : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                        }`}
                      >
                        {loc === 'ru' ? 'RU' : 'KG'}
                      </button>
                    ))}
                  </div>
                </div>

                {settings?.instagram && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Социальные сети</p>
                    <a
                      href={`https://instagram.com/${settings.instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 text-sm font-bold text-[#17212b] hover:text-[#206946] transition-colors"
                    >
                      <InstagramIcon size={18} className="text-[#206946]" />
                      <span>Instagram</span>
                    </a>
                  </div>
                )}
                
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsCallbackOpen(true);
                  }}
                  className="flex items-center justify-center gap-4 w-full py-5 bg-[#206946] text-white text-xs font-bold uppercase tracking-widest shadow-xl shadow-[#206946]/20"
                >
                  {settings?.[`callbackBtn${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('callback')}
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1440px] mx-auto container-padding relative z-[110]">
        
        {/* Top Row: Logo & Actions */}
        <div className={`flex items-center justify-between transition-all duration-300 ${displayScrolled ? 'py-4 lg:py-5' : 'py-4 lg:py-6'}`}>
          {/* Text Logo */}
          <Link href="/" className="flex items-center group relative z-[110]">
            <span className={`text-lg md:text-xl font-bold tracking-widest uppercase transition-colors ${
              displayScrolled ? 'text-[#206946]' : 'text-white'
            }`}>
              IPEQ
            </span>
          </Link>

          {/* Center Nav Links (ONLY VISIBLE WHEN SCROLLED) */}
          <nav className={`hidden lg:flex items-center gap-6 xl:gap-8 transition-all duration-300 ${
            displayScrolled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 absolute pointer-events-none'
          }`}>
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-primary-dark text-xs font-bold tracking-wide hover:text-[#206946] transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className={`hidden lg:flex items-center gap-6 xl:gap-8 transition-colors ${
            displayScrolled ? 'text-primary-dark' : 'text-white'
          }`}>
            <a href={`tel:${phone.replace(/\D/g, '')}`} className="font-bold text-sm tracking-wide hover:text-[#206946] transition-colors">
              {phone}
            </a>
            
            <button 
              onClick={() => setIsCallbackOpen(true)}
              className="text-sm font-medium hover:text-[#206946] transition-colors"
            >
              {settings?.[`callbackBtn${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('callback')}
            </button>

            {/* Language Switcher */}
            <div className={`relative group flex items-center gap-2 cursor-pointer transition-colors ${
              displayScrolled ? 'hover:text-[#206946]' : 'text-white/80 hover:text-white'
            }`}>
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium uppercase">{locale}</span>
              <ChevronDown className="w-3 h-3 transition-transform group-hover:rotate-180" />
              
              <div className="absolute top-full right-0 mt-4 w-32 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-[120]">
                <div className="overflow-hidden bg-white shadow-xl border border-gray-100">
                  {['ru', 'kg'].map((loc) => (
                    <button
                      key={loc}
                      onClick={() => {
                        const pathParts = pathname.split('/');
                        pathParts[1] = loc;
                        window.location.href = pathParts.join('/');
                      }}
                      className="w-full text-left px-4 py-3 text-[13px] font-bold uppercase text-primary-dark hover:bg-gray-100 transition-colors"
                    >
                      {loc === 'ru' ? 'Русский' : 'Кыргызча'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={isMobileMenuOpen}
            className={`lg:hidden relative z-[110] -mr-2 p-3 inline-flex items-center justify-center transition-colors duration-300 ${
              displayScrolled || isMobileMenuOpen ? 'text-primary-dark' : 'text-white'
            }`}
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {/* Bottom Row: Contained Green Navigation Bar (ONLY VISIBLE WHEN NOT SCROLLED) */}
        <div className={`hidden lg:block w-full transition-all duration-300 origin-top overflow-hidden ${
          displayScrolled ? 'h-0 opacity-0 invisible mb-0' : 'h-[53px] opacity-100 visible mb-4'
        }`}>
          <div className="bg-primary-base shadow-sm">
            <nav className="flex justify-between items-center px-6 lg:px-8 py-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-white text-[13.5px] font-bold tracking-wide hover:text-white/70 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      <CallbackModal 
        isOpen={isCallbackOpen} 
        onClose={() => setIsCallbackOpen(false)} 
        settings={settings}
      />
    </header>
  );
}
