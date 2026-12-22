import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { MaterialIcon } from '../MaterialIcon';

export type ToastTone = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone, durationMs?: number) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const TONE_STYLES: Record<ToastTone, { icon: string; badgeClass: string }> = {
  success: {
    icon: 'check_circle',
    badgeClass: 'text-status-success',
  },
  info: {
    icon: 'eco',
    badgeClass: 'text-accent-text',
  },
  warning: {
    icon: 'warning',
    badgeClass: 'text-status-warning',
  },
  error: {
    icon: 'error',
    badgeClass: 'text-status-error',
  },
};

/**
 * Stacked tactile toast notifications (bencho toast-stack + transitions.dev asymmetric open/close).
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const shouldReduceMotion = useReducedMotion();

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'success', durationMs = 3400) => {
      const id = `tm-toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone, durationMs }]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="no-print fixed bottom-5 right-4 sm:right-6 z-50 flex flex-col-reverse gap-2 pointer-events-none max-w-[min(92vw,360px)]"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast, idx) => {
            const tone = toast.tone ?? 'info';
            const style = TONE_STYLES[tone];
            const depthOffset = (toasts.length - 1 - idx) * 2;
            return (
              <m.div
                key={toast.id}
                layout
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, scale: 0.96, filter: 'blur(3px)' }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        y: -depthOffset,
                        scale: 1,
                        filter: 'blur(0px)',
                        transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                      }
                }
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 10,
                        scale: 0.97,
                        filter: 'blur(2px)',
                        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                      }
                }
                className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface border border-border shadow-elevated text-text-primary"
              >
                <MaterialIcon
                  name={style.icon}
                  size={18}
                  filled
                  className={`shrink-0 ${style.badgeClass}`}
                />
                <span className="font-label text-[13px] leading-snug flex-1">{toast.message}</span>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 w-6 h-6 rounded-full text-text-muted hover:text-text-primary hover:bg-raised inline-flex items-center justify-center transition-colors"
                >
                  <MaterialIcon name="close" size={14} />
                </button>
              </m.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
