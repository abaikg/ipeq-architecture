'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Phone, User, CheckCircle2 } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { submitLead } from '@/lib/actions/leads';

interface CallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings?: any;
}

export default function CallbackModal({ isOpen, onClose, settings }: CallbackModalProps) {
  const t = useTranslations('Contact');
  const locale = useLocale();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const firstFieldRef = useRef<HTMLInputElement>(null);

  // Lock body scroll, handle ESC, autofocus first field
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      comment: 'Обратный звонок',
    };

    try {
      const res = await submitLead(data);
      if (res.success) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          onClose();
        }, 3000);
      } else {
        setError(settings?.[`formError${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('form.error'));
      }
    } catch (err) {
      setError(settings?.[`formError${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('form.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="callback-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white shadow-2xl"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="absolute top-6 right-6 text-gray-400 hover:text-primary-dark transition-colors z-10"
            >
              <X size={24} />
            </button>

            {isSuccess ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-green-50 text-[#206946] flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={40} />
                </div>
                <h3 className="text-2xl font-bold text-primary-dark uppercase tracking-tight mb-4">
                  {settings?.[`formSuccess${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('form.success')}
                </h3>
              </div>
            ) : (
              <div className="p-8 md:p-12">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-[2px] bg-[#206946]" />
                  <h2
                    id="callback-modal-title"
                    className="text-2xl md:text-3xl font-bold text-primary-dark uppercase tracking-tighter leading-tight whitespace-pre-line"
                  >
                    {t('title')}
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <User size={12} className="text-[#206946]" />
                      {t('form.name')} <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={firstFieldRef}
                      required
                      name="name"
                      type="text"
                      autoComplete="name"
                      minLength={2}
                      maxLength={100}
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-100 text-sm focus:border-[#206946] focus:bg-white outline-none transition-all"
                      placeholder={t('form.placeholder_name')}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <Phone size={12} className="text-[#206946]" />
                      {t('form.phone')} <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      minLength={7}
                      maxLength={20}
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-100 text-sm focus:border-[#206946] focus:bg-white outline-none transition-all"
                      placeholder="+996 (___) ___-___"
                    />
                  </div>

                  {error && (
                    <div className="p-4 bg-red-50 text-red-500 text-[10px] font-bold uppercase tracking-widest">
                      {error}
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <input
                      required
                      id="modal-consent"
                      type="checkbox"
                      className="mt-1 w-4 h-4 border-gray-300 rounded-none accent-[#206946] cursor-pointer"
                    />
                    <label htmlFor="modal-consent" className="text-[11px] font-medium text-gray-400 leading-relaxed">
                      {t('form.consent_part1')}
                      <span className="text-gray-600 underline font-semibold">{t('form.consent_part2')}</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-5 bg-[#206946] text-white text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-[#174d33] transition-all shadow-xl shadow-[#206946]/20 disabled:opacity-50"
                  >
                    {isSubmitting ? t('form.submitting') : (
                      <>
                        {t('form.submit')}
                        <Send size={16} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
