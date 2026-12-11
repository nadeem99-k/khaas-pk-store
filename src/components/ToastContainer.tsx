import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto animate-fade-up flex items-start gap-3 rounded-2xl bg-[#141A16] text-white px-4 py-3.5 shadow-2xl border border-white/10"
        >
          <div className="mt-0.5 shrink-0">
            {toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-[#E5A93B]" />
            ) : toast.type === 'info' ? (
              <Info className="w-5 h-5 text-emerald-300" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-snug">{toast.title}</p>
            {toast.subtitle && (
              <p className="text-xs text-stone-300 mt-0.5 truncate">{toast.subtitle}</p>
            )}
          </div>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-stone-400 hover:text-white transition-colors p-0.5"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
