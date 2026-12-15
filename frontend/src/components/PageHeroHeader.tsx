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
  imageUrl,
  imageAlt,
  actions,
  backButton,
  compact = false,
}: PageHeroHeaderProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="no-print relative w-full bg-[#0A1615] text-white overflow-hidden border-b border-white/10">
      <img
        src={imageUrl}
        alt={imageAlt}
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0A1615] via-[#0A1615]/88 to-[#0A1615]/55"
        aria-hidden="true"
      />

      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
          compact ? 'py-5' : 'py-7 sm:py-9'
        } flex flex-col gap-3`}
      >
        {(backButton || actions) && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {backButton ? (
              <button
                type="button"
                onClick={backButton.onClick}
                className="min-h-[36px] px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-white/20 hover:text-white transition-colors"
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

        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h1
            className={`font-display font-extrabold tracking-[-0.025em] text-white text-balance leading-[1.1] ${
              compact
                ? 'text-[22px] sm:text-[26px]'
                : 'text-[26px] sm:text-[34px]'
            }`}
          >
            {title}
          </h1>
          <p className="font-body text-[14px] sm:text-[15px] text-white/80 leading-relaxed text-pretty">
            {subtitle}
          </p>
        </div>
      </m.div>
    </section>
  );
}
