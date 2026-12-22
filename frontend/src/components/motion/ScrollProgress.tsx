import { m, SpringOptions, useReducedMotion, useScroll, useSpring } from 'framer-motion';

export interface ScrollProgressProps {
  className?: string;
  springOptions?: SpringOptions;
}

const DEFAULT_SPRING: SpringOptions = {
  stiffness: 240,
  damping: 30,
  restDelta: 0.001,
};

/**
 * Top viewport reading progress hairline (adapted from motion-primitives ScrollProgress).
 */
export function ScrollProgress({
  className = '',
  springOptions = DEFAULT_SPRING,
}: ScrollProgressProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, springOptions);

  if (shouldReduceMotion) return null;

  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`no-print fixed top-0 inset-x-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-primary via-tertiary to-secondary pointer-events-none ${className}`.trim()}
    />
  );
}
