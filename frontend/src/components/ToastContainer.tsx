import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const STYLE_MAP = {
  success: {
    ring: 'ring-[#b5ebd0]',
    icon: <CheckCircle2 className="h-5 w-5 text-[#12a163]" />,
  },
  error: {
    ring: 'ring-[#fbc7de]',
    icon: <AlertCircle className="h-5 w-5 text-[#ff559d]" />,
  },
  warning: {
    ring: 'ring-[#f3dc84]',
    icon: <AlertTriangle className="h-5 w-5 text-[#d99200]" />,
  },
  info: {
    ring: 'ring-[#d9d0fd]',
    icon: <Info className="h-5 w-5 text-[#5e27f7]" />,
  },
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      {toasts.map((toast) => {
        const style = STYLE_MAP[toast.type];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-[20px] bg-[#0d0b14] p-4 text-white shadow-[0_18px_40px_rgba(13,11,20,0.28)] ring-1 ${style.ring} transition-all`}
          >
            <div className="mt-0.5 shrink-0">{style.icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-white/75">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="Đóng thông báo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
