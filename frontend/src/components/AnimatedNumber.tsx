import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { SlidingNumber } from './motion/SlidingNumber';

interface AnimatedNumberProps {
  value: number;
  format: (n: number) => string;
  durationMs?: number;
  className?: string;
  /** 'wheel' uses per-digit odometer roll; 'count' interpolates numerically over durationMs. */
  mode?: 'wheel' | 'count';
}

/** Smoothly animates numeric totals (odometer digit wheel or eased count); respects prefers-reduced-motion. */
export function AnimatedNumber({
  value,
  format,
  durationMs = 240,
  className = '',
  mode = 'wheel',
}: AnimatedNumberProps) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (mode === 'wheel') {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    const startVal = prevRef.current;
    if (shouldReduceMotion || startVal === value) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = value;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs, shouldReduceMotion, mode]);

  if (mode === 'wheel') {
    return <SlidingNumber value={format(value)} className={className} />;
  }

  return <span className={className}>{format(display)}</span>;
}
