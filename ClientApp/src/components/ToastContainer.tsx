import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastContextType {
  toast: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};

const ToastItem: React.FC<{ toast: Toast; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const duration = toast.duration ?? 5000;
    const interval = setInterval(() => {
      setProgress((p) => {
        const newProgress = p - (100 / (duration / 50));
        if (newProgress <= 0) {
          clearInterval(interval);
          setVisible(false);
          setTimeout(() => onDismiss(toast.id), 300);
          return 0;
        }
        return newProgress;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [toast.duration, toast.id, onDismiss]);

  const typeStyles: Record<ToastType, string> = {
    success: 'bg-green-600/20 border-green-500/30 text-green-400',
    error: 'bg-red-600/20 border-red-500/30 text-red-400',
    info: 'bg-blue-600/20 border-blue-500/30 text-blue-400',
    warning: 'bg-yellow-600/20 border-yellow-500/30 text-yellow-400',
  };

  const typeIcons = {
    success: <CheckCircle className="w-5 h-5 text-green-400" />,
    error: <AlertCircle className="w-5 h-5 text-red-400" />,
    info: <Info className="w-5 h-5 text-blue-400" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
  };

  if (!visible) return null;

  return (
    <div
      className={`toast-item flex items-start gap-3 p-4 rounded-lg border ${typeStyles[toast.type]} animate-slide-in`}
      role="alert"
      aria-live="polite"
    >
      <div className="flex-shrink-0 mt-0.5">{typeIcons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-text-primary">{toast.title}</p>
        {toast.message && (
          <p className="text-sm text-text-secondary mt-1">{toast.message}</p>
        )}
      </div>
      <button
        className="btn btn-ghost btn-icon text-text-muted hover:text-text-primary"
        onClick={() => {
          setVisible(false);
          setTimeout(() => onDismiss(toast.id), 300);
        }}
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
      <div
        className="absolute bottom-0 left-0 h-1 rounded-b-lg transition-all duration-50"
        style={{
          width: `${progress}%`,
          backgroundColor:
            toast.type === 'success'
              ? '#22c55e'
              : toast.type === 'error'
              ? '#ef4444'
              : toast.type === 'info'
              ? '#3b82f6'
              : '#eab308',
        }}
      />
    </div>
  );
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);
    return id;
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toast: addToast, dismiss: dismissToast }}>
      {children}
      <div className="toast-container fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-80 max-w-[calc(100vw-2rem)] pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};