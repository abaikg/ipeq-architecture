'use client';

import { useRef, useState, useCallback } from 'react';
import { UploadCloud, X, ImageIcon, Loader2, AlertTriangle, ImagePlus } from 'lucide-react';

type Props = {
  /** Current image URL (controlled). */
  value: string | null | undefined;
  /** Called with the new image URL after a successful upload, or null after removal. */
  onChange: (url: string | null) => void;
  /** Hidden input name (so the value is included in <form> submissions). */
  name?: string;
  /** Label above the dropzone. */
  label?: string;
  /** Hint text. */
  hint?: string;
  /** Aspect ratio class for the preview (e.g. "aspect-video", "aspect-square"). */
  aspect?: string;
  /** Dark mode (for use on dark admin panels). */
  dark?: boolean;
  /** Disable the input. */
  disabled?: boolean;
  /** Max file size, bytes. Default 10 MB. */
  maxSizeBytes?: number;
};

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const DEFAULT_MAX = 10 * 1024 * 1024;

export default function ImageUploader({
  value,
  onChange,
  name,
  label = 'Изображение',
  hint = 'JPG, PNG, WEBP до 10 MB. Перетащите или нажмите для выбора.',
  aspect = 'aspect-video',
  dark = false,
  disabled = false,
  maxSizeBytes = DEFAULT_MAX,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const labelTone = dark ? 'text-white/60' : 'text-gray-500';
  const hintTone = dark ? 'text-white/40' : 'text-gray-400';
  const dropBg = dark
    ? 'bg-white/[0.03] border-white/10 hover:border-white/30 hover:bg-white/[0.06]'
    : 'bg-gray-50 border-gray-200 hover:border-primary-base hover:bg-primary-base/5';
  const dropDragBg = dark
    ? 'bg-primary-base/10 border-primary-base/60'
    : 'bg-primary-base/5 border-primary-base';

  const validate = useCallback(
    (file: File): string | null => {
      if (!ALLOWED.includes(file.type)) {
        return 'Неподдерживаемый формат. Используйте JPG, PNG, WEBP или GIF.';
      }
      if (file.size > maxSizeBytes) {
        return `Файл слишком большой. Максимум ${Math.round(maxSizeBytes / 1024 / 1024)} MB.`;
      }
      return null;
    },
    [maxSizeBytes]
  );

  const uploadFile = useCallback(
    async (file: File) => {
      setError(null);
      const validationError = validate(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setIsUploading(true);
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json().catch(() => ({}));
        if (res.status === 429) {
          const retry = res.headers.get('Retry-After');
          throw new Error(
            retry ? `Слишком много загрузок. Подождите ${retry} с.` : 'Слишком много загрузок.'
          );
        }
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Не удалось загрузить файл');
        }
        // Best-effort cleanup of the previous file
        if (value && value.startsWith('/uploads/')) {
          fetch(`/api/upload?url=${encodeURIComponent(value)}`, { method: 'DELETE' }).catch(() => {});
        }
        onChange(data.url as string);
      } catch (e: any) {
        setError(e?.message || 'Ошибка загрузки');
      } finally {
        setIsUploading(false);
      }
    },
    [onChange, validate, value]
  );

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    void uploadFile(files[0]);
  };

  const handleRemove = () => {
    if (value && value.startsWith('/uploads/')) {
      fetch(`/api/upload?url=${encodeURIComponent(value)}`, { method: 'DELETE' }).catch(() => {});
    }
    onChange(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className={`block text-[10px] font-black uppercase tracking-widest ${labelTone}`}>
          {label}
        </label>
      )}

      {/* Hidden input so the URL is submitted with <form> if `name` is passed */}
      {name && <input type="hidden" name={name} value={value || ''} />}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        disabled={disabled || isUploading}
        onChange={(e) => handleFiles(e.target.files)}
      />

      {value ? (
        <div
          className={`relative ${aspect} w-full overflow-hidden rounded-2xl border ${
            dark ? 'border-white/10 bg-black/20' : 'border-gray-200 bg-gray-50'
          } group`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Превью"
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).style.opacity = '0.2';
            }}
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || isUploading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-primary-dark text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-primary-base hover:text-white transition-colors disabled:opacity-50"
            >
              <ImagePlus size={14} />
              Заменить
            </button>
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled || isUploading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-rose-600 transition-colors disabled:opacity-50"
            >
              <X size={14} />
              Удалить
            </button>
          </div>
          {isUploading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Loader2 size={28} className="text-white animate-spin" />
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragging) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          disabled={disabled || isUploading}
          className={`relative ${aspect} w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-3 transition-all p-6 text-center ${
            isDragging ? dropDragBg : dropBg
          } ${disabled || isUploading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {isUploading ? (
            <>
              <Loader2 size={28} className={dark ? 'text-white/70 animate-spin' : 'text-primary-base animate-spin'} />
              <span className={`text-[10px] font-black uppercase tracking-widest ${labelTone}`}>
                Загрузка...
              </span>
            </>
          ) : (
            <>
              <div className={`p-3 rounded-2xl ${dark ? 'bg-white/5' : 'bg-white shadow-sm'}`}>
                <UploadCloud size={26} className={dark ? 'text-white/70' : 'text-primary-base'} />
              </div>
              <span className={`text-[11px] font-black uppercase tracking-widest ${labelTone}`}>
                Загрузить изображение
              </span>
              <span className={`text-[10px] ${hintTone} max-w-xs`}>{hint}</span>
            </>
          )}
        </button>
      )}

      {error && (
        <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-[11px] font-semibold">
          <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Multi-image gallery uploader. Manages an ordered list of URLs.
 */
export function GalleryUploader({
  value,
  onChange,
  dark = false,
  maxFiles = 20,
  maxSizeBytes = DEFAULT_MAX,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  dark?: boolean;
  maxFiles?: number;
  maxSizeBytes?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const toUpload = Array.from(files).slice(0, maxFiles - value.length);
    if (toUpload.length === 0) {
      setError(`Можно загрузить максимум ${maxFiles} изображений.`);
      return;
    }

    setIsUploading(true);
    const uploaded: string[] = [];
    for (const file of toUpload) {
      if (!ALLOWED.includes(file.type)) {
        setError(`Пропущено: ${file.name} — неподдерживаемый формат.`);
        continue;
      }
      if (file.size > maxSizeBytes) {
        setError(`Пропущено: ${file.name} — слишком большой файл.`);
        continue;
      }
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (res.ok && data.success) uploaded.push(data.url as string);
      } catch {
        /* skip */
      }
    }
    if (uploaded.length > 0) onChange([...value, ...uploaded]);
    setIsUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeAt = (idx: number) => {
    const url = value[idx];
    if (url && url.startsWith('/uploads/')) {
      fetch(`/api/upload?url=${encodeURIComponent(url)}`, { method: 'DELETE' }).catch(() => {});
    }
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {value.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className={`relative aspect-square rounded-2xl overflow-hidden border ${
              dark ? 'border-white/10 bg-black/20' : 'border-gray-200 bg-gray-50'
            } group`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
            <button
              type="button"
              onClick={() => removeAt(idx)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Удалить"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {value.length < maxFiles && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all ${
              dark
                ? 'border-white/15 bg-white/[0.03] hover:border-white/30 text-white/60'
                : 'border-gray-200 bg-gray-50 hover:border-primary-base hover:bg-primary-base/5 text-gray-500'
            } ${isUploading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {isUploading ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <>
                <ImageIcon size={22} />
                <span className="text-[9px] font-black uppercase tracking-widest">Добавить</span>
              </>
            )}
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-[11px] font-semibold">
          <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
