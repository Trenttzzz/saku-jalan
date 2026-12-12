import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) {
    return null;
  }

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast-banner"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-surface-enter"
    >
      <div
        className={`flex items-center justify-between gap-3 rounded-[10px] px-4 py-3 border text-[13px] leading-[18px] font-medium ${
          isError
            ? 'bg-terracotta-tint border-terracotta/40 text-on-surface'
            : 'bg-espresso border-espresso text-on-espresso'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {isError ? (
            <AlertCircle className="w-4.5 h-4.5 text-terracotta shrink-0" />
          ) : (
            <CheckCircle2 className="w-4.5 h-4.5 text-sage-tint shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className={`p-1 rounded-full active:scale-[0.97] transition-all duration-100 ease-out shrink-0 ${
            isError
              ? 'text-terracotta hover:bg-terracotta/10'
              : 'text-on-espresso/70 hover:text-on-espresso'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
