'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Edit, Trash2, X, Search, Settings as SettingsIcon } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { getServices, updateService, deleteService, createService } from '@/lib/actions/services';
import ImageUploader from '@/components/admin/ImageUploader';
import { EmptyState, LoadingState, useConfirm, useToast } from '@/components/admin/AdminUI';

// Helper to render Lucide icon by name
const IconRenderer = ({ name, size = 20, className = "" }: { name: string, size?: number, className?: string }) => {
  const IconComponent = (LucideIcons as any)[name];
  if (!IconComponent) return <div className="w-5 h-5 bg-gray-100 rounded-sm" />;
  return <IconComponent size={size} className={className} />;
};

const COMMON_ICONS = [
  'Trees', 'Home', 'Droplets', 'Sun', 'Mountain', 'Building2', 'Map', 'Layout', 
  'Lightbulb', 'Flower2', 'Fence', 'Ruler', 'PencilRuler', 'Compass', 'Layers', 
  'Waves', 'Sparkles', 'Zap', 'Leaf', 'Palette'
];

export default function ServicesManager() {
  const [services, setServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'ru' | 'kg'>('ru');

  const toast = useToast();
  const confirm = useConfirm();

  const loadServices = useCallback(async () => {
    setIsLoading(true);
    const data = await getServices();
    setServices(data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, id?: string) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const res = id ? await updateService(id, formData) : await createService(formData);
    setSubmitting(false);

    if (res.success) {
      setEditingId(null);
      setIsAdding(false);
      await loadServices();
      toast.success(id ? 'Изменения сохранены' : 'Услуга добавлена');
    } else {
      toast.error(res.error || 'Произошла ошибка');
    }
  };

  const handleDelete = async (service: any) => {
    const ok = await confirm({
      title: 'Удалить услугу?',
      description: `«${service.titleRu}» будет удалена. Загруженное изображение также удалится с сервера.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!ok) return;

    const res = await deleteService(service.id);
    if (res.success) {
      setServices((prev) => prev.filter((s) => s.id !== service.id));
      toast.success('Услуга удалена');
    } else {
      toast.error(res.error || 'Ошибка удаления');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-4 mb-8 sm:mb-10 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary-dark tracking-tighter uppercase mb-1.5">
            Услуги
          </h1>
          <p className="text-gray-500 font-medium text-sm">Управление списком услуг компании</p>
        </div>

        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-3 bg-primary-base text-white px-6 py-3.5 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all shadow-xl shadow-primary-base/20"
          >
            <Plus size={18} />
            Добавить услугу
          </button>
        )}
      </div>

      <div className="space-y-6 sm:space-y-8 pb-20">
        {/* Add New Service Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-primary-dark rounded-[2rem] border border-primary-base/20 shadow-2xl p-6 sm:p-8 md:p-10 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tighter">Новая услуга</h2>
                  <button
                    onClick={() => setIsAdding(false)}
                    aria-label="Закрыть"
                    className="text-white/40 hover:text-white transition-colors p-2"
                  >
                    <X size={22} />
                  </button>
                </div>

                <form onSubmit={(e) => handleSubmit(e)}>
                  <ServiceFormFields activeTab={activeTab} setActiveTab={setActiveTab} />
                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-10 pt-6 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setIsAdding(false)}
                      className="px-6 py-3.5 rounded-xl bg-white/5 text-white/60 font-bold uppercase text-[10px] tracking-widest hover:bg-white/10 transition-colors"
                    >
                      Отмена
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-8 py-3.5 rounded-xl bg-primary-base text-white font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-primary-base/20 hover:bg-primary-light transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {submitting ? 'Создание...' : 'Создать'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
          <LoadingState text="Загрузка услуг..." />
        ) : services.length === 0 && !isAdding ? (
          <EmptyState
            title="Услуг пока нет"
            description="Добавьте первую услугу, чтобы она появилась в портфолио на сайте."
            icon={<SettingsIcon size={28} />}
            action={
              <button
                onClick={() => setIsAdding(true)}
                className="flex items-center gap-3 bg-primary-base text-white px-6 py-3.5 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all shadow-lg shadow-primary-base/20"
              >
                <Plus size={18} />
                Добавить услугу
              </button>
            }
          />
        ) : (
          services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/40 overflow-hidden transition-shadow hover:shadow-2xl hover:shadow-gray-200/60"
            >
              {editingId === service.id ? (
                <div className="p-6 sm:p-8 md:p-10">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-lg sm:text-xl font-black text-primary-dark uppercase tracking-tighter">
                      Редактирование
                    </h2>
                    <button
                      onClick={() => setEditingId(null)}
                      aria-label="Закрыть"
                      className="text-gray-300 hover:text-primary-dark transition-colors p-2"
                    >
                      <X size={22} />
                    </button>
                  </div>
                  <form onSubmit={(e) => handleSubmit(e, service.id)}>
                    <ServiceFormFields
                      activeTab={activeTab}
                      setActiveTab={setActiveTab}
                      initialData={service}
                      isLight
                    />
                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-10 pt-6 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-6 py-3.5 rounded-xl bg-gray-100 text-gray-500 font-bold uppercase text-[10px] tracking-widest hover:bg-gray-200 transition-colors"
                      >
                        Отмена
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-8 py-3.5 rounded-xl bg-primary-base text-white font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-primary-base/20 hover:bg-primary-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {submitting ? 'Сохранение...' : 'Сохранить'}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="p-5 sm:p-6 md:p-8 flex items-center gap-4 sm:gap-6 md:gap-8 group">
                  {/* Image preview (or icon if no image) */}
                  {service.imageUrl ? (
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={service.imageUrl}
                        alt={service.titleRu}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute bottom-1 right-1 w-7 h-7 rounded-lg bg-white/95 text-primary-base flex items-center justify-center shadow-md backdrop-blur-sm">
                        <IconRenderer name={service.iconName} size={14} />
                      </div>
                    </div>
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl bg-gray-50 flex items-center justify-center text-primary-base group-hover:bg-primary-base group-hover:text-white transition-all duration-300 shadow-sm border border-gray-100 flex-shrink-0">
                      <IconRenderer name={service.iconName} size={28} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg md:text-xl font-black text-primary-dark uppercase tracking-tight mb-1 truncate">
                      {service.titleRu}
                    </h3>
                    <p className="text-gray-400 text-xs sm:text-sm font-medium line-clamp-1">
                      {service.descRu}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => setEditingId(service.id)}
                      aria-label="Редактировать"
                      className="p-3 sm:p-4 rounded-xl bg-gray-50 text-gray-400 hover:text-primary-base hover:bg-primary-base/10 transition-all"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(service)}
                      aria-label="Удалить"
                      className="p-3 sm:p-4 rounded-xl bg-gray-50 text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ServiceFormFields({ activeTab, setActiveTab, initialData, isLight = false }: any) {
  const [selectedIcon, setSelectedIcon] = useState(initialData?.iconName || 'Map');
  const [imageUrl, setImageUrl] = useState<string | null>(initialData?.imageUrl || null);
  const textColor = isLight ? 'text-gray-900' : 'text-white';
  const labelColor = isLight ? 'text-gray-400' : 'text-white/40';
  const inputBg = isLight ? 'bg-gray-50 border-gray-200' : 'bg-white/5 border-white/10';

  return (
    <div className="space-y-10">
      {/* Language Tabs */}
      <div className={`flex gap-2 p-1 rounded-2xl mb-4 border ${isLight ? 'bg-gray-100 border-gray-200' : 'bg-white/5 border-white/10'}`}>
        {(['ru', 'kg'] as const).map(lang => (
          <button
            key={lang}
            type="button"
            onClick={() => setActiveTab(lang)}
            className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
              activeTab === lang 
                ? (isLight ? 'bg-white text-primary-base shadow-lg shadow-gray-200/50' : 'bg-primary-base text-white shadow-lg shadow-primary-base/20') 
                : (isLight ? 'text-gray-400 hover:text-primary-dark' : 'text-white/40 hover:text-white')
            }`}
          >
            {lang === 'ru' ? 'Русский' : 'Кыргызча'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-8">
          {(['ru', 'kg'] as const).map(lang => (
            <div key={lang} className={activeTab === lang ? 'space-y-6' : 'hidden'}>
              <div className="space-y-2">
                <label className={`text-[10px] font-black uppercase tracking-widest ${labelColor}`}>Заголовок ({lang})</label>
                <input
                  type="text"
                  name={`title${lang.charAt(0).toUpperCase() + lang.slice(1)}`}
                  defaultValue={initialData?.[`title${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''}
                  required={lang === 'ru'}
                  placeholder="Введите название услуги..."
                  className={`w-full border rounded-[1.5rem] px-6 py-4 font-black focus:outline-none focus:border-primary-base transition-all ${inputBg} ${textColor}`}
                />
              </div>
              <div className="space-y-2">
                <label className={`text-[10px] font-black uppercase tracking-widest ${labelColor}`}>Краткое описание ({lang})</label>
                <textarea
                  name={`desc${lang.charAt(0).toUpperCase() + lang.slice(1)}`}
                  defaultValue={initialData?.[`desc${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''}
                  required={lang === 'ru'}
                  rows={2}
                  placeholder="Опишите услугу кратко для карточки..."
                  className={`w-full border rounded-[1.5rem] px-6 py-4 font-medium focus:outline-none focus:border-primary-base resize-none transition-all ${inputBg} ${textColor}`}
                />
              </div>
              <div className="space-y-2">
                <label className={`text-[10px] font-black uppercase tracking-widest ${labelColor}`}>Подробная информация ({lang})</label>
                <textarea
                  name={`details${lang.charAt(0).toUpperCase() + lang.slice(1)}`}
                  defaultValue={initialData?.[`details${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''}
                  rows={6}
                  placeholder="Полное описание услуги для детального просмотра..."
                  className={`w-full border rounded-[1.5rem] px-6 py-4 font-medium focus:outline-none focus:border-primary-base resize-none transition-all ${inputBg} ${textColor}`}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-8">
          <ImageUploader
            label="Изображение услуги"
            hint="JPG, PNG, WEBP до 10 MB. Перетащите или нажмите для выбора."
            value={imageUrl}
            onChange={setImageUrl}
            name="imageUrl"
            dark={!isLight}
            aspect="aspect-video"
          />

          <div className="flex items-center justify-between">
            <label className={`text-[10px] font-black uppercase tracking-widest ${labelColor}`}>Выбор иконки</label>
            <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border ${isLight ? 'bg-white border-gray-100' : 'bg-white/5 border-white/5'}`}>
              <span className={`text-[9px] font-black uppercase tracking-tighter ${labelColor}`}>Превью:</span>
              <div className="text-primary-base">
                <IconRenderer name={selectedIcon} size={20} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <input
                type="text"
                name="iconName"
                value={selectedIcon}
                onChange={(e) => setSelectedIcon(e.target.value)}
                placeholder="Название (например: Trees)"
                className={`w-full border rounded-2xl pl-12 pr-6 py-4 font-black focus:outline-none focus:border-primary-base transition-all ${inputBg} ${textColor}`}
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <Search size={18} />
              </div>
            </div>

            {/* Common Icons Grid */}
            <div className={`p-6 rounded-[2rem] border ${isLight ? 'bg-gray-50 border-gray-100' : 'bg-white/5 border-white/5'}`}>
              <p className={`text-[9px] font-black uppercase tracking-widest mb-4 ${labelColor} text-center`}>Быстрый выбор</p>
              <div className="grid grid-cols-5 gap-3">
                {COMMON_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setSelectedIcon(icon)}
                    className={`aspect-square rounded-xl flex items-center justify-center transition-all border ${
                      selectedIcon === icon 
                        ? (isLight ? 'bg-primary-base text-white border-primary-base shadow-lg shadow-primary-base/20' : 'bg-white text-primary-dark border-white') 
                        : (isLight ? 'bg-white text-gray-400 border-gray-100 hover:border-primary-base hover:text-primary-base' : 'bg-white/5 text-white/40 border-white/5 hover:border-white/20 hover:text-white')
                    }`}
                    title={icon}
                  >
                    <IconRenderer name={icon} size={20} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
