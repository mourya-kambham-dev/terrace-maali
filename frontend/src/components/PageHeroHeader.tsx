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
      {imageUrl && (
        <>
          <img
            src={imageUrl}
            alt={imageAlt}
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0A1615]/92 via-[#0A1615]/78 to-[#0A1615]/45"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0A1615]/85 via-transparent to-black/30"
            aria-hidden="true"
          />
        </>
      )}

      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
          compact ? 'py-5 sm:py-7 lg:py-9' : 'py-7 sm:py-10 lg:py-12'
        } flex flex-col gap-3`}
      >
        {(backButton || actions) && (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {backButton ? (
              <button
                type="button"
                onClick={backButton.onClick}
                className="min-h-[34px] px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-black/60 transition-colors"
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
            className={`font-display font-extrabold tracking-[-0.02em] text-white text-balance leading-[1.15] ${
              compact
                ? 'text-[22px] sm:text-[26px] lg:text-[30px]'
                : 'text-[26px] sm:text-[32px] lg:text-[36px]'
            }`}
          >
            {title}
          </h1>
          <p className="font-body text-[13.5px] sm:text-[15px] text-white/80 leading-snug text-pretty">
            {subtitle}
          </p>
        </div>
      </m.div>
    </section>
  );
}
