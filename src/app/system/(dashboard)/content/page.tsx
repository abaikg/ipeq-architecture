'use client';
// Refreshed order to match client-side layout

import { useState, useEffect, useRef, createElement } from 'react';
import { getSettings, updateSettings } from '@/lib/actions/settings';
import ImageUploader from '@/components/admin/ImageUploader';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save, Globe, Info, AlertCircle, CheckCircle2, Layout, User,
  Image as ImageIcon, Loader2, Briefcase, FolderRoot,
  Zap, Search, ShieldCheck, X, Phone, Mail, MapPin, Sparkles, Trophy, Hash
} from 'lucide-react';
import { InstagramIcon } from '@/components/ui/InstagramIcon';

// Reusable Input Component
const InputField = ({ 
  label, 
  fieldKey, 
  value, 
  onChange, 
  textarea = false,
  icon
}: { 
  label: string, 
  fieldKey: string, 
  value: string, 
  onChange: (key: string, val: string) => void,
  textarea?: boolean,
  icon?: React.ReactNode
}) => {
  return (
    <div className="space-y-2 group w-full">
      <div className="flex items-center gap-2 mb-1">
        <div className="text-primary-base flex items-center justify-center">
          {icon}
        </div>
        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">
          {label}
        </label>
      </div>
      {textarea ? (
        <textarea
          value={value || ''}
          onChange={(e) => onChange(fieldKey, e.target.value)}
          rows={3}
          className="w-full bg-white border border-gray-200 focus:border-primary-base focus:ring-4 focus:ring-primary-base/5 rounded-2xl px-5 py-4 text-sm font-medium text-gray-900 focus:outline-none transition-all resize-none shadow-sm"
        />
      ) : (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(fieldKey, e.target.value)}
          className="w-full bg-white border border-gray-200 focus:border-primary-base focus:ring-4 focus:ring-primary-base/5 rounded-xl px-5 py-3.5 text-sm font-bold text-gray-900 focus:outline-none transition-all shadow-sm min-w-[120px]"
        />
      )}
    </div>
  );
};

// Section Wrap Component
const AdminSection = ({ id, title, icon, children, description }: any) => (
  <section id={id} className="scroll-mt-56 mb-16 last:mb-0">
    <div className="flex items-center gap-4 mb-6">
      <div className="w-10 h-10 rounded-xl bg-[#70892e]/10 flex items-center justify-center text-primary-base">
        {icon}
      </div>
      <div>
        <h2 className="text-lg font-black text-primary-dark uppercase tracking-tight mb-0.5">{title}</h2>
        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{description}</p>
      </div>
    </div>
    <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-10 shadow-xl shadow-gray-200/30">
      {children}
    </div>
  </section>
);

export default function ContentEditor() {
  const [settings, setSettings] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'ru' | 'kg'>('ru');
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [activeNav, setActiveNav] = useState('hero');

  useEffect(() => {
    async function load() {
      const data = await getSettings();
      if (data) setSettings(data);
    }
    load();
  }, []);

  // Handle active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'values', 'projects', 'materials', 'services', 'about', 'work-steps', 'advantages', 'contacts', 'footer', 'seo'];
      const current = sections.find(id => {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          return rect.top >= 0 && rect.top <= 400;
        }
        return false;
      });
      if (current) setActiveNav(current);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    const res = await updateSettings(settings);
    if (res.success) setStatus({ type: 'success', message: 'Настройки сохранены!' });
    else setStatus({ type: 'error', message: 'Ошибка при сохранении' });
    setIsSaving(false);
    setTimeout(() => setStatus(null), 5000);
    // Refresh preview iframe if present
    try {
      const iframe = document.getElementById('admin-preview-iframe') as HTMLIFrameElement | null;
      if (iframe) {
        iframe.src = '/ru?preview=1&ts=' + Date.now();
      }
    } catch (e) {
      // ignore
    }
  };

  const updateField = (field: string, value: string) => {
    setSettings((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) updateField(field, data.url);
    } finally {
      setIsUploading(false);
    }
  };

  if (!settings) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-primary-base" />
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Загрузка...</p>
    </div>
  );

  const l = (field: string) => `${field}${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`;

  const navItems = [
    { id: 'hero', name: 'Главная', icon: <Layout size={12} /> },
    { id: 'values', name: 'Ценности', icon: <ShieldCheck size={12} /> },
    { id: 'projects', name: 'Портфолио', icon: <FolderRoot size={12} /> },
    { id: 'materials', name: 'Материалы', icon: <Hash size={12} /> },
    { id: 'services', name: 'Услуги', icon: <Zap size={12} /> },
    { id: 'about', name: 'О компании', icon: <User size={12} /> },
    { id: 'work-steps', name: 'Этапы работы', icon: <Trophy size={12} /> },
    { id: 'advantages', name: 'Почему мы', icon: <Sparkles size={12} /> },
    { id: 'contacts', name: 'Контакты', icon: <Phone size={12} /> },
    { id: 'footer', name: 'Футер', icon: <Briefcase size={12} /> },
    { id: 'seo', name: 'SEO', icon: <Search size={12} /> },
  ];

  return (
    <div className="max-w-5xl mx-auto pb-40 px-4">
      
      {/* Header Sticky Control Bar */}
      <div className="sticky top-0 z-[60] bg-gray-50/90 backdrop-blur-xl py-6 border-b border-gray-100 mb-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Language Tabs */}
          <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
            {(['ru', 'kg'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveTab(lang)}
                className={`px-8 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                  activeTab === lang ? 'bg-primary-dark text-white shadow-lg' : 'text-gray-400 hover:text-primary-dark'
                }`}
              >
                {lang === 'ru' ? 'Русский' : 'Кыргыз'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              Live Mode (v2.0 - {new Date().toLocaleTimeString()})
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-3 bg-primary-base text-white px-10 py-3.5 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-primary-dark transition-all shadow-xl shadow-primary-base/20"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save size={16} />}
              {isSaving ? 'Сохранение...' : 'Опубликовать всё'}
            </button>
            <button
              onClick={() => {
                const iframe = document.getElementById('admin-preview-iframe') as HTMLIFrameElement | null;
                if (iframe) {
                  // toggle visibility
                  iframe.classList.toggle('hidden');
                } else {
                  window.open('/system/preview', '_blank');
                }
              }}
              className="flex items-center gap-3 bg-white text-primary-dark px-6 py-3.5 rounded-xl font-black text-[10px] tracking-widest hover:bg-gray-50 transition-all border"
            >
              Просмотр
            </button>
          </div>
        </div>

        {/* Quick Jump Horizontal Nav with ACTIVE highlighting */}
        <div className="mt-6 -mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar pb-2 snap-x">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveNav(item.id);
                document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`shrink-0 snap-start whitespace-nowrap inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm border ${
                activeNav === item.id
                  ? 'bg-primary-base text-white border-primary-base shadow-lg shadow-primary-base/20'
                  : 'bg-white text-gray-400 border-gray-100 hover:text-primary-base hover:border-primary-base'
              }`}
            >
              {item.icon}
              {item.name}
            </button>
          ))}
        </div>
      </div>

      {/* Content Sections */}
      <div className="space-y-12">
        
        <AdminSection id="hero" title="Главный экран" icon={<Layout size={20} />} description="Центральный баннер">
          <div className="grid grid-cols-1 gap-8">
            <InputField label="Главный заголовок" fieldKey={l('heroTitle')} value={settings[l('heroTitle')]} onChange={updateField} icon={<Layout size={12} strokeWidth={2.5} />} />
            <InputField label="Подзаголовок" fieldKey={l('heroSub')} value={settings[l('heroSub')]} onChange={updateField} textarea icon={<Info size={12} strokeWidth={2.5} />} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">

              <ImageUploader
                label="Фото главного экрана"
                hint="Используется в Hero-блоке. Рекомендуется 1920×1080."
                value={settings.heroImage}
                onChange={(url) => updateField('heroImage', url || '')}
                aspect="aspect-video"
              />
            </div>
          </div>
        </AdminSection>

        <AdminSection id="values" title="Ценности" icon={<ShieldCheck size={20} />} description="5 карточек преимуществ">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5].map(num => (
              <div key={num} className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-6">
                <div className="w-10 h-10 rounded-xl bg-[#70892e] text-white flex items-center justify-center font-black text-xs">0{num}</div>
                <InputField label="Заголовок карточки" fieldKey={l(`feat${num}Title`)} value={settings[l(`feat${num}Title`)]} onChange={updateField} />
                <InputField label="Описание карточки" fieldKey={l(`feat${num}Desc`)} value={settings[l(`feat${num}Desc`)]} onChange={updateField} textarea />
                {/* Icon picker — feat icon IS rendered on client via DynamicIcon */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Иконка (Lucide)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={settings[`feat${num}Icon`] || ''}
                      onChange={e => updateField(`feat${num}Icon`, e.target.value)}
                      placeholder="Напр: PenTool"
                      className="flex-1 bg-white border border-gray-200 focus:border-primary-base rounded-xl px-4 py-3 text-sm font-bold text-gray-900 focus:outline-none transition-all shadow-sm"
                    />
                    <a
                      href="https://lucide.dev/icons/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[9px] font-bold text-primary-base uppercase tracking-widest whitespace-nowrap hover:underline"
                    >
                      Все иконки →
                    </a>
                  </div>
                  <p className="text-[9px] text-gray-400 font-medium">Иконка отображается на сайте над заголовком</p>
                </div>
              </div>
            ))}
          </div>
        </AdminSection>

        <AdminSection id="projects" title="Портфолио" icon={<FolderRoot size={20} />} description="Галерея работ">
          <div className="grid grid-cols-1 gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputField label="Верхний тэг" fieldKey={l('projectsTitle')} value={settings[l('projectsTitle')]} onChange={updateField} />
              <InputField label="Главный заголовок" fieldKey={l('projectsSub')} value={settings[l('projectsSub')]} onChange={updateField} />
            </div>
          </div>
        </AdminSection>

        <AdminSection id="materials" title="Материалы" icon={<Hash size={20} />} description="Что мы используем">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(num => (
              <div key={num} className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-6">
                <div className="w-10 h-10 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center font-black text-xs">M{num}</div>
                <InputField label={`Заголовок материала ${num}`} fieldKey={l(`mat${num}Title`)} value={settings[l(`mat${num}Title`)]} onChange={updateField} />
                <InputField label={`Описание материала ${num}`} fieldKey={l(`mat${num}Desc`)} value={settings[l(`mat${num}Desc`)]} onChange={updateField} textarea />
                <ImageUploader
                  label={`Изображение материала ${num}`}
                  value={settings[`mat${num}Image`]}
                  onChange={(url) => updateField(`mat${num}Image`, url || '')}
                  aspect="aspect-video"
                />
              </div>
            ))}
          </div>
        </AdminSection>

        <AdminSection id="services" title="Услуги" icon={<Zap size={20} />} description="Заголовки компетенций">
          <div className="grid grid-cols-1 gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputField label="Верхний тэг" fieldKey={l('servicesTitle')} value={settings[l('servicesTitle')]} onChange={updateField} />
              <InputField label="Главный заголовок" fieldKey={l('servicesSub')} value={settings[l('servicesSub')]} onChange={updateField} />
            </div>
          </div>
        </AdminSection>

        <AdminSection id="about" title="О компании" icon={<User size={20} />} description="Ваша история">
          <div className="grid grid-cols-1 gap-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <div className="space-y-6">
                <InputField label="Заголовок раздела" fieldKey={l('aboutTitle')} value={settings[l('aboutTitle')]} onChange={updateField} />
                <InputField label="Описание студии" fieldKey={l('aboutDesc')} value={settings[l('aboutDesc')]} onChange={updateField} textarea />
              </div>
              <ImageUploader
                label="Фото раздела «О компании»"
                hint="Желательно квадратное или 4:3."
                value={settings.aboutImage}
                onChange={(url) => updateField('aboutImage', url || '')}
                aspect="aspect-square"
              />
            </div>
            
          </div>
        </AdminSection>

        <AdminSection id="work-steps" title="Этапы работы" icon={<Trophy size={20} />} description="Процесс реализации">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(num => (
              <div key={num} className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-6">
                <div className="w-10 h-10 rounded-xl bg-primary-dark text-white flex items-center justify-center font-black text-xs">0{num}</div>
                <InputField label={`Заголовок этапа ${num}`} fieldKey={l(`step${num}Title`)} value={settings[l(`step${num}Title`)]} onChange={updateField} />
                <InputField label={`Описание этапа ${num}`} fieldKey={l(`step${num}Desc`)} value={settings[l(`step${num}Desc`)]} onChange={updateField} textarea />
              </div>
            ))}
          </div>
        </AdminSection>

        <AdminSection id="advantages" title="Почему мы" icon={<Sparkles size={20} />} description="Наши сильные стороны">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5].map(num => (
              <div key={num} className="p-6 bg-white rounded-[2rem] border border-gray-100 space-y-6 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-primary-base text-white flex items-center justify-center font-black text-xs">A{num}</div>
                <InputField label={`Заголовок преимущества ${num}`} fieldKey={l(`adv${num}Title`)} value={settings[l(`adv${num}Title`)]} onChange={updateField} />
                <InputField label={`Описание преимущества ${num}`} fieldKey={l(`adv${num}Desc`)} value={settings[l(`adv${num}Desc`)]} onChange={updateField} textarea />
              </div>
            ))}
          </div>
        </AdminSection>

        <AdminSection id="contacts" title="Контакты" icon={<Phone size={20} />} description="Телефон, email, адрес и форма">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-8">
              <InputField label="Номер телефона" fieldKey="phone" value={settings.phone} onChange={updateField} icon={<Phone size={12} strokeWidth={2.5} />} />
              <InputField label="Email" fieldKey="email" value={settings.email} onChange={updateField} icon={<Mail size={12} strokeWidth={2.5} />} />
              <InputField label="Instagram" fieldKey="instagram" value={settings.instagram} onChange={updateField} icon={<InstagramIcon size={12} strokeWidth={2.5} />} />
              <InputField label="Адрес" fieldKey={l('address')} value={settings[l('address')]} onChange={updateField} icon={<MapPin size={12} strokeWidth={2.5} />} textarea />
            </div>
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <InputField label="Тэг раздела" fieldKey={l('contactTitle')} value={settings[l('contactTitle')]} onChange={updateField} />
                <InputField label="Заголовок раздела" fieldKey={l('contactSub')} value={settings[l('contactSub')]} onChange={updateField} />
              </div>
              <InputField label="Текст кнопки «Заказать звонок»" fieldKey={l('callbackBtn')} value={settings[l('callbackBtn')]} onChange={updateField} />
              <div className="pt-6 space-y-6 border-t border-gray-50 mt-2">
                <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Системные сообщения формы</h4>
                <InputField label="Сообщение об успешной отправке" fieldKey={l('formSuccess')} value={settings[l('formSuccess')]} onChange={updateField} textarea />
                <InputField label="Сообщение об ошибке" fieldKey={l('formError')} value={settings[l('formError')]} onChange={updateField} textarea />
              </div>
            </div>
          </div>
        </AdminSection>

        <AdminSection id="footer" title="Футер" icon={<Briefcase size={20} />} description="Завершение">
          <div className="space-y-8">
            <InputField label="Копирайт" fieldKey={l('copyright')} value={settings[l('copyright')]} onChange={updateField} />
          </div>
        </AdminSection>

        <AdminSection id="seo" title="SEO / Поиск" icon={<Search size={20} />} description="Продвижение в Google / Yandex">
          <div className="space-y-12">
            
            {/* Google Preview Emulator */}
            <div className="p-8 bg-gray-50 rounded-3xl border border-gray-100">
              <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-6">Предпросмотр в Google</h4>
              <div className="space-y-1 max-w-xl">
                <div className="text-[14px] text-[#202124] mb-1">ipeq.kg › {activeTab}</div>
                <div className="text-[20px] text-[#1a0dab] font-medium hover:underline cursor-pointer leading-tight mb-1">
                  {settings[l('metaTitle')] || 'Заголовок вашего сайта'}
                </div>
                <div className="text-[14px] text-[#4d5156] leading-relaxed line-clamp-2">
                  {settings[l('metaDesc')] || 'Описание вашего сайта, которое будет отображаться в результатах поиска...'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-8">
                <InputField label="Заголовок (Meta Title)" fieldKey={l('metaTitle')} value={settings[l('metaTitle')]} onChange={updateField} icon={<Globe size={12} strokeWidth={2.5} />} />
                <InputField label="Описание (Meta Description)" fieldKey={l('metaDesc')} value={settings[l('metaDesc')]} onChange={updateField} textarea icon={<Search size={12} strokeWidth={2.5} />} />
                <InputField label="Ключевые слова (Keywords)" fieldKey={l('metaKeywords')} value={settings[l('metaKeywords')]} onChange={updateField} textarea icon={<Hash size={12} strokeWidth={2.5} />} />
              </div>
              <div className="space-y-3">
                <ImageUploader
                  label="Обложка для соцсетей (OG Image)"
                  hint="Показывается при репосте ссылки. Рекомендуется 1200×630."
                  value={settings.ogImage}
                  onChange={(url) => updateField('ogImage', url || '')}
                  aspect="aspect-video"
                />
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                  Будет отображаться при репосте ссылки в WhatsApp, Telegram, Facebook и Instagram.
                </p>
              </div>
            </div>
          </div>
        </AdminSection>

      </div>

      {/* Inline Preview iframe (hidden by default) */}
      <div className="mt-8">
        <div className="w-full h-[60vh] border rounded-lg overflow-hidden hidden" id="admin-preview-container">
          <iframe id="admin-preview-iframe" src="/ru?preview=1" title="Site Preview" className="w-full h-full" />
        </div>
      </div>

      {/* Status Notification */}
      <AnimatePresence>
        {status && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-10 right-10 z-[100] flex items-center gap-4 p-6 rounded-3xl shadow-2xl border backdrop-blur-xl min-w-[320px] ${
              status.type === 'success' ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-rose-500 border-rose-400 text-white'
            }`}
          >
            {status.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
            <span className="font-bold text-sm uppercase tracking-widest">{status.message}</span>
            <button onClick={() => setStatus(null)} className="ml-auto p-2"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
