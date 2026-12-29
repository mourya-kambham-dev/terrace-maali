import { m, useReducedMotion } from 'framer-motion';

interface DigitWheelProps {
  digit: number;
}

const DIGIT_SPRING = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 26,
  mass: 0.45,
};

function DigitWheel({ digit }: DigitWheelProps) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-block w-[1ch] h-[1.15em] overflow-hidden align-bottom tabular-nums"
    >
      <m.span
        className="flex flex-col items-center leading-[1.15em]"
        animate={{ y: `-${digit * 10}%` }}
        transition={DIGIT_SPRING}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-[1.15em] flex items-center justify-center">
            {i}
          </span>
        ))}
      </m.span>
    </span>
  );
}

export interface SlidingNumberProps {
  /** Formatted string or number (e.g. "₹1,450" or 24). Digits animate via vertical wheel; symbols stay crisp. */
  value: number | string;
  className?: string;
}

/**
 * Tactile odometer-style rolling digit counter that preserves currency symbols, commas, and units.
 * Adapted from motion-primitives SlidingNumber + bencho rolling-counter without extra measure deps.
 */
export function SlidingNumber({ value, className = '' }: SlidingNumberProps) {
  const shouldReduceMotion = useReducedMotion();
  const str = typeof value === 'number' ? value.toString() : value;

  if (shouldReduceMotion) {
    return <span className={`tabular-nums ${className}`.trim()}>{str}</span>;
  }

  const chars = str.split('');
  // Key digits from the right so inserting/removing a leading thousands digit doesn't reset lower places.
  let digitIndexFromRight = 0;
  const keyedChars = [...chars]
    .reverse()
    .map((ch) => {
      const isDigit = ch >= '0' && ch <= '9';
      const key = isDigit ? `d-${digitIndexFromRight++}` : `s-${ch}-${digitIndexFromRight}`;
      return { ch, isDigit, key };
    })
    .reverse();

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`.trim()}>
      <span className="sr-only">{str}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {keyedChars.map(({ ch, isDigit, key }) =>
          isDigit ? (
            <DigitWheel key={key} digit={Number(ch)} />
          ) : (
            <span key={key} className="inline-block">
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          )
        )}
      </span>
    </span>
  );
}
