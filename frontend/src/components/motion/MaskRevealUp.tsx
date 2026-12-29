import { m, useInView, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';

export interface MaskRevealUpProps {
  /** Text content. Use "\n" to separate lines, or pass `lines` instead. */
  children?: string;
  className?: string;
  /** Delay before the animation starts, in milliseconds. */
  delay?: number;
  /** Explicit line array. Takes precedence over children. */
  lines?: string[];
  /** Per-line stagger, in milliseconds. */
  stagger?: number;
  /** Animate only once the text scrolls into view. */
  triggerOnView?: boolean;
}

const DURATION_S = 0.72;
const MS = 1000;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Per-line masked reveal with upward motion and soft blur.
 * Adapted from SmoothUI (`mask-reveal-up`).
 */
export function MaskRevealUp({
  children,
  lines: linesProp,
  className = '',
  delay = 0,
  stagger = 90,
  triggerOnView = false,
}: MaskRevealUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion();
  const play = (!triggerOnView || inView) && !shouldReduceMotion;

  const lines = linesProp ?? (children ? children.split('\n') : []);
  const label = lines.join(' ');

  return (
    <span className={className} ref={ref} style={{ display: 'block' }}>
      <span className="sr-only">{label}</span>
      {lines.map((line, index) => (
        <span
          key={index}
          aria-hidden="true"
          style={{
            display: 'block',
            overflow: 'hidden',
            paddingBlock: '0.14em',
            marginBlock: '-0.14em',
            paddingInline: '0.04em',
            marginInline: '-0.04em',
          }}
        >
          <m.span
            key={shouldReduceMotion ? 'static' : 'motion'}
            animate={play ? { filter: 'blur(0px)', opacity: 1, y: 0 } : undefined}
            aria-hidden="true"
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { filter: 'blur(6px)', opacity: 0, y: 28 }
            }
            style={{ display: 'block' }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : {
                    delay: delay / MS + (index * stagger) / MS,
                    duration: DURATION_S,
                    ease: EASE,
                  }
            }
          >
            {line}
          </m.span>
        </span>
      ))}
    </span>
  );
}
