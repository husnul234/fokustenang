import { X } from 'lucide-react';
import { ToastMessage } from '../types/pomodoro';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-40 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto bg-white dark:bg-[#1E231F] border border-[#E5E4DF] dark:border-[#2C332D] rounded-xl shadow-md px-4 py-3 flex items-start justify-between gap-3"
    >
      <div>
        <p className="text-sm font-medium text-[#1F2421] dark:text-[#ECEFEA]">{toast.title}</p>
        <p className="text-xs text-[#646B66] dark:text-[#98A09A] mt-0.5">{toast.subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup pemberitahuan"
        className="p-1.5 -mr-1 -mt-0.5 text-[#8E9590] dark:text-[#7D857F] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] rounded-md transition-colors shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
