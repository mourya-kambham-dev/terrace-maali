import { m, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import { MaterialIcon } from '../MaterialIcon';

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
  icon?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
  tone?: 'default' | 'hero';
}

const SEGMENT_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

/** Active tab / segment uses Teal (`bg-secondary text-on-secondary`) with spring-sliding indicator. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = false,
  tone = 'default',
}: SegmentedControlProps<T>) {
  const layoutGroupId = useId();
  const shouldReduceMotion = useReducedMotion();
  const isHero = tone === 'hero';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${fullWidth ? 'flex w-full' : 'inline-flex flex-wrap'} gap-1 p-1 rounded-xl border ${
        isHero ? 'bg-hero-border/40 border-hero-border' : 'bg-raised border-border'
      }`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative ${fullWidth ? 'flex-1' : ''} min-h-[40px] px-3 py-1.5 rounded-lg font-label text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text ${
              active
                ? isHero
                  ? 'text-on-tertiary font-semibold'
                  : 'text-on-secondary font-semibold'
                : isHero
                  ? 'text-hero-muted hover:text-hero-text'
                  : 'text-text-primary hover:bg-surface/60'
            }`}
          >
            {active && (
              <m.span
                layoutId={shouldReduceMotion ? undefined : `segment-pill-${layoutGroupId}`}
                transition={shouldReduceMotion ? { duration: 0 } : SEGMENT_SPRING}
                aria-hidden="true"
                className={`absolute inset-0 rounded-lg shadow-soft ${
                  isHero ? 'bg-hero-numeral' : 'bg-secondary'
                }`}
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
              {opt.icon && <MaterialIcon name={opt.icon} size={16} />}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
