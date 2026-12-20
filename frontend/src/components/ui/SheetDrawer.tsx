import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import React, { useEffect } from 'react';
import { MaterialIcon } from '../MaterialIcon';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface SheetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClassName?: string;
  variant?: 'modal' | 'side';
  tone?: 'surface' | 'hero';
}

/** Accessible 3-zone modal / side-panel / bottom-sheet container with smooth Framer Motion transitions. */
export function SheetDrawer({
  isOpen,
  onClose,
  title,
  children,
  headerExtra,
  footer,
  maxWidthClassName = 'max-w-2xl',
  variant = 'modal',
  tone = 'surface',
}: SheetDrawerProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const isSide = variant === 'side';
  const isHero = tone === 'hero';
  const hasPinnedZones = Boolean(headerExtra || footer);

  const bgClass = isHero ? 'bg-hero-bg text-hero-text' : 'bg-surface text-text-primary';
  const borderClass = isHero ? 'border-hero-border' : 'border-border';
  const titleClass = isHero ? 'text-hero-text' : 'text-text-primary';
  const closeBtnClass = isHero
    ? 'bg-white/10 border-white/15 text-hero-text hover:border-[#EDAE1C]/70'
    : 'bg-raised border-border text-text-primary hover:border-selected-border';
  const fadeFromClass = isHero ? 'from-hero-bg' : 'from-surface';

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE_OUT }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className={`fixed inset-0 z-50 flex bg-black/60 backdrop-blur-[3px] ${
            isSide
              ? 'items-end sm:items-stretch sm:justify-end'
              : 'items-end sm:items-center justify-center sm:p-4'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <m.div
            initial={
              shouldReduceMotion
                ? false
                : isSide
                  ? { opacity: 0, x: 48 }
                  : { opacity: 0, y: 28, scale: 0.98 }
            }
            animate={isSide ? { opacity: 1, x: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? undefined
                : isSide
                  ? { opacity: 0, x: 48 }
                  : { opacity: 0, y: 20, scale: 0.98 }
            }
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className={`${bgClass} ${borderClass} shadow-2xl flex flex-col overflow-hidden ${
              isSide
                ? `w-full ${maxWidthClassName} max-h-[92dvh] sm:max-h-none sm:h-full rounded-t-3xl sm:rounded-none sm:rounded-l-3xl border sm:border-y-0 sm:border-r-0 sm:border-l`
                : `w-full ${maxWidthClassName} max-h-[90dvh] rounded-t-3xl sm:rounded-3xl border`
            } ${hasPinnedZones ? '' : 'overflow-y-auto p-5 sm:p-6 gap-4'}`}
          >
            {hasPinnedZones ? (
              <>
                {/* Zone 1: Pinned Header + Search/Filter */}
                <div className={`shrink-0 px-5 sm:px-6 pt-3 sm:pt-5 pb-3.5 border-b ${borderClass} flex flex-col gap-3 ${bgClass}`}>
                  <div
                    className={`w-10 h-1 rounded-full mx-auto sm:hidden ${isHero ? 'bg-white/25' : 'bg-border'}`}
                    aria-hidden="true"
                  />
                  <header className="flex items-center justify-between gap-3">
                    <h2 className={`font-headline text-headline-md ${titleClass}`}>{title}</h2>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label={`Close ${title}`}
                      className={`w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors ${closeBtnClass}`}
                    >
                      <MaterialIcon name="close" size={18} />
                    </button>
                  </header>
                  {headerExtra}
                </div>

                {/* Zone 2: Scrollable Body with Soft Edge Fades */}
                <div className="relative flex-1 min-h-0 flex flex-col">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 inset-x-0 h-3 bg-gradient-to-b ${fadeFromClass} to-transparent z-10`}
                  />
                  <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4">
                    {children}
                  </div>
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 inset-x-0 h-4 bg-gradient-to-t ${fadeFromClass} to-transparent z-10`}
                  />
                </div>

                {/* Zone 3: Pinned Footer */}
                {footer && (
                  <div className={`shrink-0 px-5 sm:px-6 py-3.5 border-t ${borderClass} ${bgClass}`}>
                    {footer}
                  </div>
                )}
              </>
            ) : (
              <>
                <header className="flex items-center justify-between gap-3">
                  <h2 className={`font-headline text-headline-md ${titleClass}`}>{title}</h2>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={`Close ${title}`}
                    className={`w-11 h-11 rounded-full border inline-flex items-center justify-center transition-colors ${closeBtnClass}`}
                  >
                    <MaterialIcon name="close" size={18} />
                  </button>
                </header>
                {children}
              </>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
