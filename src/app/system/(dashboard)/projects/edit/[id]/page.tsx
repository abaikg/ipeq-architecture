'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { getProjectById, updateProject } from '@/lib/actions/projects';
import { getCategories } from '@/lib/actions/categories';
import { motion } from 'framer-motion';
import { Save, X, Image as ImageIcon, Globe, AlertCircle, CheckCircle2, MapPin, Loader2, FolderTree, Plus, Calendar } from 'lucide-react';
import Link from 'next/link';
import ImageUploader, { GalleryUploader } from '@/components/admin/ImageUploader';

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'ru' | 'kg'>('ru');
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const [projData, catsData] = await Promise.all([getProjectById(id), getCategories()]);
      if (projData) {
        setProject(projData);
        setCoverUrl((projData as any).coverImage ?? null);
        setGallery(((projData as any).images || []).map((img: any) => img.url));
      } else {
        setStatus({ type: 'error', message: 'Проект не найден' });
      }
      setCategories(catsData);
      setIsLoading(false);
    })();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!coverUrl) {
      setStatus({ type: 'error', message: 'Обложка обязательна' });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    const fd = new FormData(e.currentTarget);
    const payload: Record<string, any> = {
      titleRu: (fd.get('titleRu') as string) || '',
      titleKg: (fd.get('titleKg') as string) || '',
      titleEn: '',
      descriptionRu: (fd.get('descriptionRu') as string) || '',
      descriptionKg: (fd.get('descriptionKg') as string) || '',
      descriptionEn: '',
      cityRu: (fd.get('cityRu') as string) || '',
      cityKg: (fd.get('cityKg') as string) || '',
      cityEn: '',
      year: (fd.get('year') as string) || String(new Date().getFullYear()),
      categoryId: (fd.get('categoryId') as string) || '',
      coverImage: coverUrl,
      gallery,
    };

    try {
      const res = await updateProject(id, payload);
      if (res.success) {
        setStatus({ type: 'success', message: 'Проект успешно обновлён!' });
        setTimeout(() => router.push('/system/projects'), 1200);
      } else {
        setStatus({ type: 'error', message: res.error || 'Произошла ошибка' });
      }
    } catch {
      setStatus({ type: 'error', message: 'Ошибка соединения' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-gray-400">
        <Loader2 className="w-10 h-10 animate-spin" />
        <p className="font-bold uppercase text-[10px] tracking-widest">Загрузка данных...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-black text-primary-dark tracking-tighter uppercase mb-2">Редактировать проект</h1>
          <p className="text-gray-500 font-medium text-sm">Изменение существующего кейса</p>
        </div>
        <Link
          href="/system/projects"
          className="p-4 rounded-2xl bg-white border border-gray-100 text-gray-400 hover:text-primary-dark transition-all shadow-sm"
        >
          <X size={24} />
        </Link>
      </div>

      {status && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-8 p-5 rounded-2xl flex items-center gap-4 border ${
            status.type === 'success'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
              : 'bg-rose-50 border-rose-100 text-rose-700'
          }`}
        >
          {status.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
          <span className="font-bold text-sm uppercase tracking-wider">{status.message}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 pb-20">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 border border-gray-100 shadow-xl shadow-gray-200/50">
          <div className="flex items-center gap-4 text-primary-base mb-8">
            <ImageIcon size={20} />
            <h2 className="text-sm font-black uppercase tracking-widest">Обложка проекта</h2>
          </div>
          <ImageUploader
            value={coverUrl}
            onChange={setCoverUrl}
            label="Главное фото"
            hint="Замените, чтобы обновить обложку. Старая будет удалена."
            aspect="aspect-[4/3]"
          />
        </div>

        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 border border-gray-100 shadow-xl shadow-gray-200/50">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4 text-primary-base">
              <Plus size={20} />
              <h2 className="text-sm font-black uppercase tracking-widest">Галерея фотографий</h2>
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              {gallery.length} фото
            </span>
          </div>
          <GalleryUploader value={gallery} onChange={setGallery} />
        </div>

        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 border border-gray-100 shadow-xl shadow-gray-200/50">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
            <div className="flex items-center gap-4 text-primary-base">
              <FolderTree size={20} />
              <h2 className="text-sm font-black uppercase tracking-widest">Категория</h2>
            </div>
            <Link
              href="/system/categories"
              className="text-xs font-bold text-primary-base hover:underline uppercase tracking-widest"
            >
              Управление категориями
            </Link>
          </div>

          <select
            name="categoryId"
            defaultValue={project?.categoryId || ''}
            required
            className="w-full bg-gray-50 border border-gray-100 focus:border-primary-base rounded-2xl px-6 py-4 text-primary-dark font-bold focus:outline-none transition-colors appearance-none"
          >
            <option value="">Выберите категорию...</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nameRu}
              </option>
            ))}
          </select>
        </div>

        {/* Year */}
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 border border-gray-100 shadow-xl shadow-gray-200/50">
          <div className="flex items-center gap-4 text-primary-base mb-8">
            <Calendar size={20} />
            <h2 className="text-sm font-black uppercase tracking-widest">Год реализации</h2>
          </div>
          <div className="relative">
            <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
            <input
              name="year"
              defaultValue={project?.year || String(new Date().getFullYear())}
              placeholder="Например: 2024"
              maxLength={10}
              className="w-full bg-gray-50 border border-gray-100 focus:border-primary-base rounded-2xl pl-14 pr-6 py-4 text-primary-dark font-bold focus:outline-none transition-colors"
            />
          </div>
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mt-3">
            Год отображается на карточке проекта в каталоге
          </p>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden">
          <div className="flex border-b border-gray-100 bg-gray-50/50 p-2">
            {(['ru', 'kg'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveTab(lang)}
                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-xs uppercase tracking-[0.2em] transition-all duration-300 ${
                  activeTab === lang
                    ? 'bg-white text-primary-base shadow-sm'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Globe size={16} />
                {lang === 'ru' ? 'Русский' : 'Кыргызча'}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8 md:p-12 space-y-8">
            {(['ru', 'kg'] as const).map((lang) => (
              <div key={lang} className={activeTab === lang ? 'block space-y-6' : 'hidden'}>
                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Название проекта ({lang.toUpperCase()})
                  </label>
                  <input
                    name={`title${lang.charAt(0).toUpperCase() + lang.slice(1)}`}
                    defaultValue={project?.[`title${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''}
                    required={lang === 'ru'}
                    placeholder="Введите название..."
                    className="w-full bg-gray-50 border border-gray-100 focus:border-primary-base rounded-2xl px-6 py-4 text-primary-dark font-bold text-lg focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Город / Локация ({lang.toUpperCase()})
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input
                      name={`city${lang.charAt(0).toUpperCase() + lang.slice(1)}`}
                      defaultValue={project?.[`city${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''}
                      required={lang === 'ru'}
                      className="w-full bg-gray-50 border border-gray-100 focus:border-primary-base rounded-2xl pl-14 pr-6 py-4 text-primary-dark font-bold focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Описание ({lang.toUpperCase()})
                  </label>
                  <textarea
                    name={`description${lang.charAt(0).toUpperCase() + lang.slice(1)}`}
                    defaultValue={project?.[`description${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''}
                    required={lang === 'ru'}
                    rows={4}
                    placeholder="Опишите детали проекта..."
                    className="w-full bg-gray-50 border border-gray-100 focus:border-primary-base rounded-2xl px-6 py-4 text-primary-dark font-medium leading-relaxed focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>
            ))}

            <div className="pt-10 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !coverUrl}
                className="flex items-center gap-3 bg-primary-base text-white px-10 py-5 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all duration-300 shadow-xl shadow-primary-base/20 disabled:opacity-50 disabled:grayscale"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save size={18} />}
                {isSubmitting ? 'Сохранение...' : 'Сохранить изменения'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
