'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { submitLead } from '@/lib/actions/leads';
import { ArrowRight, CheckCircle2, AlertCircle, MapPin, Phone, Mail, Send } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2).max(50),
  phone: z.string().min(9),
  comment: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Contact({ settings }: { settings?: any }) {
  const t = useTranslations('Contact');
  const locale = useLocale();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  // Translated field-level error messages (replace any default Zod text)
  const nameError = errors.name ? t('form.errors.name') : '';
  const phoneError = errors.phone ? t('form.errors.phone') : '';

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    setErrorMessage('');
    
    try {
      const res = await submitLead(data);
      if (res.success) {
        setSuccessMessage(settings?.[`formSuccess${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('form.success'));
        reset();
        setTimeout(() => setSuccessMessage(''), 5000);
      } else {
        setErrorMessage(settings?.[`formError${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('form.error'));
      }
    } catch (e) {
      setErrorMessage(settings?.[`formError${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || t('form.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const address = settings?.[`address${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || 'Бишкек, Кыргызстан';
  const phone = settings?.phone || '+996 (555) 000-000';
  const email = settings?.email || 'info@ipeq.kg';
  const instagram = settings?.instagram || 'ipeq_architecture';

  const contactInfo = [
    { icon: MapPin, label: t('address_label'), value: address, link: null },
    { icon: Phone, label: t('phone_label'), value: phone, link: `tel:${phone.replace(/\D/g, '')}` },
    { icon: Mail, label: t('email_label'), value: email, link: `mailto:${email}` },
  ];

  return (
    <section id="contact" className="py-20 md:py-28 bg-[#fcfcfc] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto container-padding relative z-10">
        <div className="bg-white border border-gray-100 rounded-sm shadow-sm overflow-hidden p-8 md:p-16 lg:p-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            {/* Left: Title & Info */}
            <div className="lg:col-span-4 space-y-12">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-4 mb-4">
                  <span className="w-10 h-[2px] bg-[#206946]" />
                  <p className="text-[#206946] font-bold text-[10px] uppercase tracking-[0.4em]">
                    {settings?.[`contactTitle${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || settings?.contactTitleRu || t('contact_tag')}
                  </p>
                </div>
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-[#17212b] leading-[1.2] uppercase tracking-tighter whitespace-pre-line">
                  {settings?.[`contactSub${locale.charAt(0).toUpperCase() + locale.slice(1)}`] || settings?.contactSubRu || t('form_title')}
                </h2>
              </motion.div>

              <div className="space-y-8">
                {contactInfo.map((item, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-gray-50 border border-gray-100 flex items-center justify-center text-[#206946] shrink-0">
                      <item.icon size={18} strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{item.label}</p>
                      {item.link ? (
                        <a href={item.link} className="text-sm font-bold text-primary-dark hover:text-[#206946] transition-colors">
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm font-bold text-primary-dark">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Form */}
            <div className="lg:col-span-8">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <input 
                      type="text" 
                      placeholder="Ваше имя"
                      {...register('name')}
                      className={`w-full bg-white border ${errors.name ? 'border-red-500' : 'border-gray-300'} px-5 py-4 text-sm font-medium text-primary-dark placeholder:text-gray-400 focus:border-[#206946] focus:outline-none transition-colors`}
                    />
                    {errors.name && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest">{nameError}</p>}
                  </div>

                  <div className="space-y-2">
                    <input 
                      type="tel" 
                      placeholder="Телефон"
                      {...register('phone')}
                      className={`w-full bg-white border ${errors.phone ? 'border-red-500' : 'border-gray-300'} px-5 py-4 text-sm font-medium text-primary-dark placeholder:text-gray-400 focus:border-[#206946] focus:outline-none transition-colors`}
                    />
                    {errors.phone && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest">{phoneError}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <textarea 
                    placeholder="Пожелания"
                    {...register('comment')}
                    rows={4}
                    className="w-full bg-white border border-gray-300 px-5 py-4 text-sm font-medium text-primary-dark placeholder:text-gray-400 focus:border-[#206946] focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* Consent */}
                <div className="flex items-center gap-3 pt-2">
                  <div className="relative flex items-center h-5">
                    <input
                      id="consent"
                      type="checkbox"
                      required
                      className="w-4 h-4 border-gray-300 rounded-none accent-[#206946] focus:ring-[#206946] cursor-pointer"
                    />
                  </div>
                  <label htmlFor="consent" className="text-xs font-medium text-gray-500">
                    {t('form.consent_part1')}<span className="text-gray-700 underline cursor-pointer font-semibold">{t('form.consent_part2')}</span>
                  </label>
                </div>

                {/* Status Messages */}
                {successMessage && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 p-4 bg-green-50 text-[#206946] font-bold text-xs uppercase tracking-widest">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {successMessage}
                  </motion.div>
                )}
                
                <div className="pt-4">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="bg-[#206946] hover:bg-[#15452e] text-white font-bold py-4 px-12 text-sm transition-all duration-300 disabled:opacity-50 uppercase tracking-wider"
                  >
                    {isSubmitting ? 'Отправка...' : 'Отправить'}
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      </div>
    </section>

  );
}
