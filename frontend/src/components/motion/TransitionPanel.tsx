import { AnimatePresence, m, Transition, useReducedMotion, Variant } from 'framer-motion';
import React from 'react';

export interface TransitionPanelProps {
  children: React.ReactNode[];
  activeIndex: number;
  className?: string;
  transition?: Transition;
  variants?: { enter: Variant; center: Variant; exit: Variant };
  custom?: unknown;
}

const DEFAULT_TRANSITION: Transition = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
};

const DEFAULT_VARIANTS = {
  enter: { opacity: 0, y: 8, filter: 'blur(3px)' },
  center: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -6, filter: 'blur(2px)' },
};

/**
 * Smooth blur + slide + fade panel switcher for multi-step forms and tabbed views.
 * Adapted from motion-primitives TransitionPanel + transitions.dev panel-reveal.
 */
export function TransitionPanel({
  children,
  activeIndex,
  className = '',
  transition = DEFAULT_TRANSITION,
  variants = DEFAULT_VARIANTS,
  custom,
}: TransitionPanelProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children[activeIndex]}</div>;
  }

  return (
    <div className={`relative ${className}`.trim()}>
      <AnimatePresence initial={false} mode="popLayout" custom={custom}>
        <m.div
          key={activeIndex}
          custom={custom}
          variants={variants}
          transition={transition}
          initial="enter"
          animate="center"
          exit="exit"
        >
          {children[activeIndex]}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
