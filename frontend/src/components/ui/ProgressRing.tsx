import { useReducedMotion } from 'framer-motion';
import React from 'react';

interface ProgressRingProps {
  percent: number;
  size?: number;
  children?: React.ReactNode;
}

/** SVG progress ring respecting prefers-reduced-motion. */
export function ProgressRing({ percent, size = 72, children }: ProgressRingProps) {
  const shouldReduceMotion = useReducedMotion();
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, percent)) / 100);

  return (
    <div
      className="relative shrink-0 inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full h-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-progress-track)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-progress-fill)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={
            shouldReduceMotion
              ? undefined
              : { transition: 'stroke-dashoffset 260ms ease' }
          }
        />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  );
}
