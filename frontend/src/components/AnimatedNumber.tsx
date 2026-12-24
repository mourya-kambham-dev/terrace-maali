import NumberFlow from '@number-flow/react';
import { useReducedMotion } from 'framer-motion';
import { CurrencyCode, CURRENCY_CONFIGS } from '../utils/currency';

interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;
  currencyCode?: CurrencyCode;
  durationMs?: number;
  className?: string;
  mode?: 'wheel' | 'count';
}

/**
 * Powered by @number-flow/react (details.so Number Flow).
 * Renders spring-physics digit wheels with automatic horizontal FLIP layout shifts.
 */
export function AnimatedNumber({
  value,
  format,
  currencyCode,
  className = '',
}: AnimatedNumberProps) {
  const shouldReduceMotion = useReducedMotion();

  if (currencyCode) {
    const cfg = CURRENCY_CONFIGS[currencyCode];
    const displayValue = Math.round(value * cfg.perBaseUnit);
    return (
      <NumberFlow
        value={displayValue}
        locales={cfg.locale}
        format={{
          style: 'currency',
          currency: cfg.code,
          maximumFractionDigits: 0,
        }}
        respectMotionPreference={!shouldReduceMotion}
        className={className}
      />
    );
  }

  if (format) {
    const formatted = format(value);
    const match = formatted.match(/^([^\d\-]*)(-?[\d,.\s]+)(.*)$/);
    if (match) {
      const [, prefix, numStr, suffix] = match;
      const numeric = Number(numStr.replace(/[,\s]/g, ''));
      if (Number.isFinite(numeric)) {
        return (
          <NumberFlow
            value={numeric}
            prefix={prefix || undefined}
            suffix={suffix || undefined}
            format={{ maximumFractionDigits: 0 }}
            respectMotionPreference={!shouldReduceMotion}
            className={className}
          />
        );
      }
    }
    return <span className={className}>{formatted}</span>;
  }

  return (
    <NumberFlow
      value={value}
      format={{ maximumFractionDigits: 0 }}
      respectMotionPreference={!shouldReduceMotion}
      className={className}
    />
  );
}
