import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { dismissToast } from '@/store/slices/uiSlice';
import { cn } from '@/utils/formatters';

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

function ToastItem({ toast, onDismiss }) {
  const Icon = ICONS[toast.variant] || Info;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[2px] border bg-charcoal-900 p-4 shadow-2xl',
        toast.variant === 'error'
          ? 'border-red-500/50 text-red-200'
          : toast.variant === 'success'
            ? 'border-lime-accent/50 text-bone-100'
            : 'border-charcoal-600 text-bone-100'
      )}
    >
      <Icon
        className={cn(
          'mt-0.5 h-4 w-4 shrink-0',
          toast.variant === 'error'
            ? 'text-red-400'
            : toast.variant === 'success'
              ? 'text-lime-accent'
              : 'text-bone-400'
        )}
      />
      <div className="min-w-0 flex-1 text-sm">
        {toast.title && <p className="font-medium text-bone-100">{toast.title}</p>}
        {toast.message && <p className="mt-0.5 text-xs text-bone-400">{toast.message}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="text-bone-400 hover:text-bone-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.ui.toasts);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-50 flex flex-col gap-2.5 sm:bottom-5 sm:left-auto sm:right-5 sm:w-full sm:max-w-sm"
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={(id) => dispatch(dismissToast(id))}
        />
      ))}
    </div>
  );
}

