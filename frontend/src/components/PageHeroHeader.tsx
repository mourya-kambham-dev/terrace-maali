import { m, useReducedMotion } from 'framer-motion';
import React from 'react';
import { MaterialIcon } from './MaterialIcon';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface PageHeroHeaderProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
  actions?: React.ReactNode;
  backButton?: {
    label: string;
    onClick: () => void;
  };
  compact?: boolean;
}

/**
 * Clean dark-botanical banner grounded in terrace photography without generic eyebrow/stat-pill template chrome.
 */
export function PageHeroHeader({
  title,
  subtitle,
  actions,
  backButton,
  compact = false,
}: PageHeroHeaderProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="no-print relative w-full bg-raised text-text-primary overflow-hidden border-b border-border">
      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
          compact ? 'py-3.5 sm:py-4' : 'py-5 sm:py-6'
        } flex flex-col gap-2.5`}
      >
        {(backButton || actions) && (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {backButton ? (
              <button
                type="button"
                onClick={backButton.onClick}
                className="min-h-[34px] px-3 py-1 rounded-full bg-surface border border-border text-text-primary font-label text-[12px] inline-flex items-center gap-1.5 hover:border-selected-border transition-colors"
              >
                <MaterialIcon name="arrow_back" size={15} weight={600} />
                <span>{backButton.label}</span>
              </button>
            ) : (
              <span />
            )}
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        )}

        <div className="flex flex-col gap-1 max-w-2xl">
          <h1
            className={`font-display font-extrabold tracking-[-0.02em] text-text-primary text-balance leading-[1.15] ${
              compact
                ? 'text-[20px] sm:text-[24px]'
                : 'text-[24px] sm:text-[30px]'
            }`}
          >
            {title}
          </h1>
          <p className="font-body text-[13.5px] sm:text-[14.5px] text-text-muted leading-snug text-pretty">
            {subtitle}
          </p>
        </div>
      </m.div>
    </section>
  );
}
