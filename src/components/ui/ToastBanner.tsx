import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useApp();

  if (!toast) return null;

  const Icon =
    toast.tone === 'error'
      ? AlertTriangle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  const toneClasses =
    toast.tone === 'error'
      ? 'border-rose-200 bg-white text-rose-900'
      : toast.tone === 'info'
        ? 'border-sky-200 bg-white text-slate-900'
        : 'border-emerald-200 bg-white text-slate-900';

  const iconColor =
    toast.tone === 'error'
      ? 'text-rose-600'
      : toast.tone === 'info'
        ? 'text-sky-600'
        : 'text-emerald-600';

  return (
    <div
      className="fixed bottom-5 right-5 z-50 max-w-sm"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg ${toneClasses}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} aria-hidden="true" />
        <div className="flex-1 text-sm">
          <p className="font-semibold text-slate-900">{toast.title}</p>
          {toast.description && (
            <p className="mt-0.5 text-xs text-slate-600">{toast.description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
