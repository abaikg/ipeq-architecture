'use client';

import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, AlertCircle, X, Loader2, Inbox } from 'lucide-react';

/* =========================================================================
   <LoadingState />
   ========================================================================= */
export function LoadingState({
  text = 'Загрузка...',
  className = '',
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center min-h-[40vh] gap-4 text-gray-400 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="w-10 h-10 animate-spin text-primary-base" />
      <p className="font-bold uppercase text-[10px] tracking-widest">{text}</p>
    </div>
  );
}

/* =========================================================================
   <EmptyState />
   ========================================================================= */
export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="text-center py-16 sm:py-20 px-6 bg-white border-2 border-dashed border-gray-200 rounded-3xl">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gray-50 text-gray-400 mb-4">
        {icon ?? <Inbox size={28} />}
      </div>
      <h3 className="text-base sm:text-lg font-black text-primary-dark uppercase tracking-tight mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

/* =========================================================================
   <ConfirmDialog />
   ========================================================================= */
type ConfirmOptions = {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
};

type ConfirmContextValue = (opts: ConfirmOptions) => Promise<boolean>;
const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function useConfirm(): ConfirmContextValue {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used inside <AdminProviders />');
  return ctx;
}

function ConfirmDialog({
  open,
  options,
  onResolve,
}: {
  open: boolean;
  options: ConfirmOptions | null;
  onResolve: (v: boolean) => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onResolve(false);
    };
    document.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => cancelRef.current?.focus(), 50);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open, onResolve]);

  return (
    <AnimatePresence>
      {open && options && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onResolve(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center ${
                    options.destructive
                      ? 'bg-rose-50 text-rose-500'
                      : 'bg-primary-base/10 text-primary-base'
                  }`}
                >
                  <AlertTriangle size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3
                    id="confirm-title"
                    className="text-base font-black text-primary-dark uppercase tracking-tight mb-2"
                  >
                    {options.title}
                  </h3>
                  {options.description && (
                    <p className="text-sm text-gray-500 leading-relaxed">{options.description}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={() => onResolve(false)}
                  className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold uppercase tracking-widest transition-colors"
                >
                  {options.cancelText ?? 'Отмена'}
                </button>
                <button
                  type="button"
                  onClick={() => onResolve(true)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors text-white shadow-lg ${
                    options.destructive
                      ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/20'
                      : 'bg-primary-base hover:bg-primary-dark shadow-primary-base/20'
                  }`}
                >
                  {options.confirmText ?? 'Подтвердить'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* =========================================================================
   <Toast />  +  useToast()
   ========================================================================= */
type ToastKind = 'success' | 'error' | 'info';
type ToastItem = { id: number; kind: ToastKind; message: string };

type ToastContextValue = {
  push: (kind: ToastKind, message: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};
const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <AdminProviders />');
  return ctx;
}

const TOAST_VISUALS: Record<ToastKind, { icon: ReactNode; cls: string }> = {
  success: {
    icon: <CheckCircle2 size={20} />,
    cls: 'bg-emerald-500 text-white shadow-emerald-500/30',
  },
  error: { icon: <AlertCircle size={20} />, cls: 'bg-rose-500 text-white shadow-rose-500/30' },
  info: { icon: <AlertCircle size={20} />, cls: 'bg-primary-dark text-white shadow-black/20' },
};

function ToastViewport({
  items,
  onDismiss,
}: {
  items: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed z-[250] inset-x-4 bottom-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:left-auto flex flex-col gap-2 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {items.map((t) => {
          const v = TOAST_VISUALS[t.kind];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              role="status"
              className={`pointer-events-auto sm:min-w-[320px] max-w-md flex items-start gap-3 p-4 pr-3 rounded-2xl shadow-2xl ${v.cls}`}
            >
              <span className="flex-shrink-0 mt-0.5">{v.icon}</span>
              <p className="flex-1 text-sm font-semibold leading-snug">{t.message}</p>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                aria-label="Закрыть"
                className="flex-shrink-0 p-1 -m-1 opacity-70 hover:opacity-100 transition-opacity"
              >
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/* =========================================================================
   <AdminProviders /> — bundles Confirm + Toast
   ========================================================================= */
export default function AdminProviders({ children }: { children: ReactNode }) {
  // Confirm state
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    options: ConfirmOptions | null;
    resolve: ((v: boolean) => void) | null;
  }>({ open: false, options: null, resolve: null });

  const confirm = useCallback<ConfirmContextValue>((options) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ open: true, options, resolve });
    });
  }, []);

  const resolveConfirm = useCallback(
    (v: boolean) => {
      confirmState.resolve?.(v);
      setConfirmState({ open: false, options: null, resolve: null });
    },
    [confirmState]
  );

  // Toast state
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const push = useCallback((kind: ToastKind, message: string) => {
    const id = nextId.current++;
    setToasts((prev) => [...prev, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const toastApi = useMemo<ToastContextValue>(
    () => ({
      push,
      success: (m) => push('success', m),
      error: (m) => push('error', m),
      info: (m) => push('info', m),
    }),
    [push]
  );

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      <ToastContext.Provider value={toastApi}>
        {children}
        <ConfirmDialog
          open={confirmState.open}
          options={confirmState.options}
          onResolve={resolveConfirm}
        />
        <ToastViewport items={toasts} onDismiss={dismiss} />
      </ToastContext.Provider>
    </ConfirmContext.Provider>
  );
}
