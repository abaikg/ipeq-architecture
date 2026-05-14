'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Edit, Trash2, X, FolderTree, Lock } from 'lucide-react';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/lib/actions/categories';
import { EmptyState, LoadingState, useToast, useConfirm } from '@/components/admin/AdminUI';

export default function CategoriesManager() {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'ru' | 'kg'>('ru');
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();
  const confirm = useConfirm();

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    const data = await getCategories();
    setCategories(data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, id?: string) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const res = id ? await updateCategory(id, formData) : await createCategory(formData);
    setSubmitting(false);

    if (res.success) {
      setEditingId(null);
      setIsAdding(false);
      await loadCategories();
      toast.success(id ? 'Категория обновлена' : 'Категория создана');
    } else {
      toast.error(res.error || 'Произошла ошибка');
    }
  };

  const handleDelete = async (cat: any) => {
    const ok = await confirm({
      title: 'Удалить категорию?',
      description: `«${cat.nameRu}» будет удалена безвозвратно. Если в категории есть проекты, удаление не выполнится.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!ok) return;

    const res = await deleteCategory(cat.id);
    if (res.success) {
      await loadCategories();
      toast.success('Категория удалена');
    } else {
      toast.error(res.error || 'Ошибка удаления');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-start justify-between gap-4 mb-8 sm:mb-10 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary-dark tracking-tighter uppercase mb-1.5">
            Категории
          </h1>
          <p className="text-gray-500 font-medium text-sm">Управление категориями проектов</p>
        </div>

        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-3 bg-primary-base text-white px-6 py-3.5 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all shadow-xl shadow-primary-base/20"
          >
            <Plus size={18} />
            Создать категорию
          </button>
        )}
      </div>

      <div className="space-y-6">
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
                  <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tighter">
                    Новая категория
                  </h2>
                  <button
                    onClick={() => setIsAdding(false)}
                    aria-label="Закрыть"
                    className="text-white/40 hover:text-white transition-colors p-2"
                  >
                    <X size={22} />
                  </button>
                </div>

                <form onSubmit={(e) => handleSubmit(e)}>
                  <CategoryFields activeTab={activeTab} setActiveTab={setActiveTab} />
                  <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8 pt-6 border-t border-white/5">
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
          <LoadingState text="Загрузка категорий..." />
        ) : categories.length === 0 ? (
          <EmptyState
            title="Категорий пока нет"
            description="Создайте первую категорию, чтобы группировать проекты в портфолио."
            icon={<FolderTree size={28} />}
            action={
              <button
                onClick={() => setIsAdding(true)}
                className="flex items-center gap-3 bg-primary-base text-white px-6 py-3.5 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-primary-dark transition-all shadow-lg shadow-primary-base/20"
              >
                <Plus size={18} />
                Создать категорию
              </button>
            }
          />
        ) : (
          categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/40 overflow-hidden transition-shadow hover:shadow-2xl"
            >
              {editingId === cat.id ? (
                <div className="p-6 sm:p-8 md:p-10">
                  <form onSubmit={(e) => handleSubmit(e, cat.id)}>
                    <CategoryFields
                      activeTab={activeTab}
                      setActiveTab={setActiveTab}
                      initialData={cat}
                      isLight
                    />
                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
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
                        className="px-8 py-3.5 rounded-xl bg-primary-base text-white font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-primary-base/20 hover:bg-primary-dark transition-colors disabled:opacity-60"
                      >
                        {submitting ? 'Сохранение...' : 'Сохранить'}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="p-5 sm:p-6 md:p-8 flex items-center gap-4 sm:gap-6 group">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-primary-base group-hover:bg-primary-base group-hover:text-white transition-all duration-300 shadow-sm flex-shrink-0">
                    <FolderTree size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg md:text-xl font-bold text-primary-dark uppercase tracking-tight mb-1 truncate">
                      {cat.nameRu}
                    </h3>
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                      Проектов: {cat._count.projects}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => setEditingId(cat.id)}
                      aria-label="Редактировать"
                      className="p-3 sm:p-4 rounded-xl bg-gray-50 text-gray-400 hover:text-primary-base hover:bg-primary-base/10 transition-all"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat)}
                      disabled={cat._count.projects > 0}
                      aria-label={
                        cat._count.projects > 0
                          ? 'Нельзя удалить категорию с проектами'
                          : 'Удалить'
                      }
                      title={
                        cat._count.projects > 0
                          ? 'В категории есть проекты — сначала удалите их'
                          : 'Удалить категорию'
                      }
                      className="p-3 sm:p-4 rounded-xl bg-gray-50 text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-gray-50 disabled:hover:text-gray-400"
                    >
                      {cat._count.projects > 0 ? <Lock size={18} /> : <Trash2 size={18} />}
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

function CategoryFields({
  activeTab,
  setActiveTab,
  initialData,
  isLight = false,
}: {
  activeTab: 'ru' | 'kg';
  setActiveTab: (l: 'ru' | 'kg') => void;
  initialData?: any;
  isLight?: boolean;
}) {
  const tabsWrap = isLight ? 'bg-gray-100 border-gray-200' : 'bg-white/5 border-white/10';
  const tabActive = isLight
    ? 'bg-white text-primary-base shadow-sm'
    : 'bg-primary-base text-white shadow-lg shadow-primary-base/20';
  const tabIdle = isLight ? 'text-gray-400' : 'text-white/40 hover:text-white/70';
  const labelTone = isLight ? 'text-gray-500' : 'text-white/40';
  const inputCls = isLight
    ? 'bg-gray-50 border-gray-200 text-gray-900 focus:bg-white focus:border-primary-base'
    : 'bg-white/5 border-white/10 text-white focus:border-primary-base';

  return (
    <div className="space-y-6">
      <div className={`flex gap-2 p-1 rounded-2xl border ${tabsWrap}`}>
        {(['ru', 'kg'] as const).map((lang) => (
          <button
            key={lang}
            type="button"
            onClick={() => setActiveTab(lang)}
            className={`flex-1 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all focus:outline-none focus:ring-2 focus:ring-primary-base/40 ${
              activeTab === lang ? tabActive : tabIdle
            }`}
          >
            {lang === 'ru' ? 'Русский' : 'Кыргызча'}
          </button>
        ))}
      </div>

      {(['ru', 'kg'] as const).map((lang) => (
        <div key={lang} className={activeTab === lang ? 'space-y-2' : 'hidden'}>
          <label className={`text-[10px] font-bold uppercase tracking-widest ${labelTone}`}>
            Название ({lang.toUpperCase()})
          </label>
          <input
            type="text"
            name={`name${lang.charAt(0).toUpperCase() + lang.slice(1)}`}
            defaultValue={
              initialData?.[`name${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''
            }
            required={lang === 'ru'}
            placeholder="Например: Жилые комплексы"
            className={`w-full border rounded-xl px-5 py-3.5 font-bold focus:outline-none transition-all ${inputCls}`}
          />
        </div>
      ))}
    </div>
  );
}
