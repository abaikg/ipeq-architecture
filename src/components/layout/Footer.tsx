'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Mail, MapPin } from 'lucide-react';
import { useState } from 'react';
import CallbackModal from '../modals/CallbackModal';


export default function Footer({ settings }: { settings?: any }) {
  const locale = useLocale();
  const t = useTranslations('Footer');
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);

  const address = settings?.[`address${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || 'Бишкек, Кыргызстан';
  const phone = settings?.phone || '+996 (555) 000-000';
  const email = settings?.email || 'info@ipeq.kg';


  return (
    <footer className="bg-[#050805] text-white pt-20 pb-10 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto container-padding relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 items-start mb-20">
          
          {/* Column 1: Main Links */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <Link href={`/${locale}#projects`} className="text-sm font-bold uppercase tracking-[0.2em] hover:text-[#206946] transition-colors">
              {t('projects')}
            </Link>
            <Link href={`/${locale}#about`} className="text-sm font-bold uppercase tracking-[0.2em] hover:text-[#206946] transition-colors">
              {t('studio')}
            </Link>
            <Link href={`/${locale}#contact`} className="text-sm font-bold uppercase tracking-[0.2em] hover:text-[#206946] transition-colors">
              {t('contacts')}
            </Link>
          </div>

          {/* Column 2: Catalog */}
          <div className="lg:col-span-3 space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-[#206946]">{t('catalog_title')}</h4>
            <ul className="space-y-3">
              {[
                { name: t('landscape'), href: '#services' },
                { name: t('design'), href: '#services' },
                { name: t('improvement'), href: '#services' },
                { name: t('greening'), href: '#services' },
                { name: t('lighting'), href: '#services' }
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-[13px] font-medium text-white/50 hover:text-white transition-colors">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: About */}
          <div className="lg:col-span-2 space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-[#206946]">{t('about_title')}</h4>
            <ul className="space-y-3">
              {[
                { name: t('values'), href: '#about' },
                { name: t('vacancies'), href: '#' }
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-[13px] font-medium text-white/50 hover:text-white transition-colors">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="lg:col-span-4 space-y-6 lg:pl-10">
            <div className="space-y-6">
              <div className="flex flex-col gap-1">
                <a href={`tel:${phone.replace(/\D/g, '')}`} className="text-xl font-bold tracking-tight hover:text-[#206946] transition-colors">
                  {phone}
                </a>
                <button 
                  onClick={() => setIsCallbackOpen(true)}
                  className="text-[11px] font-bold uppercase tracking-widest text-[#206946] text-left hover:text-white transition-colors"
                >
                  {settings?.[`callbackBtn${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('callback')}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-white/30" />
                <a href={`mailto:${email}`} className="text-sm font-medium text-white/70 hover:text-white transition-colors">
                  {email}
                </a>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-white/30 shrink-0 mt-1" />
                <p className="text-sm font-medium text-white/70 leading-relaxed max-w-[240px]">
                  {address}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-8">
            <p className="text-[11px] font-medium text-white/30 uppercase tracking-widest">
              © {new Date().getFullYear()} {settings?.[`copyright${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || 'IPEQ ARCHITECTURE'}
            </p>
            {/* Mock Bitrix Logo */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-white/10 text-[10px] font-bold text-white/40 uppercase tracking-tighter">
              <div className="w-2 h-2 rounded-full bg-[#206946] animate-pulse"></div>
              Powered by IPEQ CORE
            </div>
          </div>
          
          <div className="flex items-center gap-8 text-[11px] font-medium text-white/30 uppercase tracking-widest">
            <Link href="/privacy" className="hover:text-white transition-colors">{t('privacy')}</Link>
            <div className="flex items-center gap-2">
              <span>{t('development')}</span>
              <a href="https://wa.me/996779715638" target="_blank" rel="noopener noreferrer" className="text-white/60 font-bold tracking-tighter hover:text-[#206946] transition-colors">ABAIKB</a>
            </div>
          </div>
        </div>
      </div>
      <CallbackModal 
        isOpen={isCallbackOpen} 
        onClose={() => setIsCallbackOpen(false)} 
        settings={settings}
      />
    </footer>

  );
}
