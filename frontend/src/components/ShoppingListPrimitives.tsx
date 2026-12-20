import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import React from 'react';

interface TactileCheckRowProps {
  checked: boolean;
  onToggle: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
}

/**
 * Tactile checklist row inspired by Bencho's Checklist:
 * springy box swell on check, clamped SVG stroke-draw tick, and smooth strike-through.
 */
export function TactileCheckRow({
  checked,
  onToggle,
  title,
  subtitle,
  trailing,
}: TactileCheckRowProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`group w-full text-left px-3.5 py-2.5 flex items-start justify-between gap-3 transition-colors duration-150 hover:bg-raised/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        checked ? 'bg-raised/30' : 'bg-surface'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {/* Springy checkbox */}
        <m.span
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : checked
                ? { scale: [1, 1.16, 1] }
                : { scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 480, damping: 24 }}
          className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] shrink-0 flex items-center justify-center border transition-colors duration-150 ${
            checked
              ? 'bg-secondary border-secondary text-white'
              : 'bg-surface border-border group-hover:border-primary'
          }`}
        >
          <svg
            viewBox="0 0 14 14"
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <m.path
              d="M2.8 7.3L5.6 10.1L11.2 4.1"
              initial={false}
              animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.2, ease: 'easeOut' }
              }
            />
          </svg>
        </m.span>

        <div className="min-w-0">
          <div className="relative inline-block max-w-full">
            <span
              className={`font-label text-[13.5px] leading-snug transition-colors duration-150 ${
                checked ? 'text-text-muted' : 'text-text-primary'
              }`}
            >
              {title}
            </span>
            {/* Clamped strike-through rule */}
            <m.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleX: checked ? 1 : 0, opacity: checked ? 0.75 : 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: 'easeOut' }
              }
              style={{ originX: 0 }}
              className="pointer-events-none absolute left-0 right-0 top-1/2 h-[1.5px] bg-text-muted rounded-full"
            />
          </div>
          {subtitle && (
            <div
              className={`font-body text-[12px] mt-0.5 transition-opacity duration-150 ${
                checked ? 'text-text-muted/70' : 'text-text-muted'
              }`}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>

      {trailing && (
        <div
          className={`shrink-0 transition-opacity duration-150 ${
            checked ? 'opacity-50' : 'opacity-100'
          }`}
        >
          {trailing}
        </div>
      )}
    </button>
  );
}

interface PillToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
}

/**
 * Physical spring pill toggle inspired by Bencho's liq-toggle.
 */
export function PillToggle({
  checked,
  onChange,
  label,
  description,
  trailing,
}: PillToggleProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-full text-left rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        checked
          ? 'bg-raised/70 border-primary/45'
          : 'bg-surface border-border hover:border-selected-border'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Spring pill switch */}
        <span
          aria-hidden="true"
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
            checked ? 'bg-primary' : 'bg-border'
          }`}
        >
          <m.span
            layout={false}
            initial={false}
            animate={{ x: checked ? 16 : 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 520, damping: 30 }
            }
            className="h-4 w-4 rounded-full bg-white shadow-sm"
          />
        </span>

        <div className="min-w-0">
          <div className="font-label text-[13px] text-text-primary">{label}</div>
          {description && (
            <div className="font-body text-[12px] text-text-muted truncate">
              {description}
            </div>
          )}
        </div>
      </div>

      {trailing && <div className="shrink-0">{trailing}</div>}
    </button>
  );
}

interface SmoothDisclosureProps {
  open: boolean;
  children: React.ReactNode;
}

/** Smooth height + opacity accordion wrapper for inline panels. */
export function SmoothDisclosure({ open, children }: SmoothDisclosureProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <m.div
          initial={shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
          }
          className="overflow-hidden"
        >
          <div className="pt-0.5">{children}</div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** Subtle animated border shimmer reserved strictly for the primary CTA. */
export function BorderTrailAccent({ children }: { children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className="relative rounded-full">{children}</div>;
  }

  return (
    <div className="relative rounded-full p-[1.5px] overflow-hidden">
      <m.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute -inset-[100%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(217,119,6,0.55)_320deg,transparent_360deg)]"
      />
      <div className="relative rounded-full bg-surface">{children}</div>
    </div>
  );
}
