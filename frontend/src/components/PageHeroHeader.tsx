import { m, useReducedMotion } from 'framer-motion';
import React from 'react';
import { MaterialIcon } from './MaterialIcon';
import { MaskRevealUp } from './motion';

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
    <section className="no-print relative w-full bg-[#0A1615] text-[#FAE4B5] overflow-hidden border-b border-white/10">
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
                className="group min-h-[32px] py-1 text-white/80 hover:text-white font-label text-[12.5px] inline-flex items-center gap-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white rounded"
              >
                <MaterialIcon
                  name="arrow_back"
                  size={15}
                  weight={600}
                  className="transition-transform duration-150 group-hover:-translate-x-0.5"
                />
                <span>{backButton.label}</span>
              </button>
            ) : (
              <span />
            )}
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        )}

        <div className="flex flex-col gap-2 max-w-2xl">
          <h1
            className={`font-display font-extrabold tracking-[-0.02em] text-white text-balance leading-[1.18] ${
              compact
                ? 'text-[24px] sm:text-[28px] lg:text-[32px]'
                : 'text-[28px] sm:text-[34px] lg:text-[38px]'
            }`}
          >
            <MaskRevealUp delay={40} stagger={70}>
              {title}
            </MaskRevealUp>
          </h1>
          <p className="font-body text-[14px] sm:text-[15.5px] text-white/80 leading-relaxed text-pretty">
            {subtitle}
          </p>
        </div>
      </m.div>
    </section>
  );
}
