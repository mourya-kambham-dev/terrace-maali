import { useReducedMotion } from 'framer-motion';
import React from 'react';

export interface MarqueeStripProps {
  children: React.ReactNode;
  className?: string;
  /** Duration in seconds for one full loop. */
  durationSec?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
}

/**
 * Smooth editorial infinite marquee with edge fade mask and pause-on-hover.
 * Falls back to a clean wrapping flex row when prefers-reduced-motion is enabled.
 */
export function MarqueeStrip({
  children,
  className = '',
  durationSec = 28,
  reverse = false,
  pauseOnHover = true,
}: MarqueeStripProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`flex flex-wrap gap-3 ${className}`.trim()}>{children}</div>;
  }

  return (
    <div
      className={`group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${className}`.trim()}
      style={{ ['--tm-marquee-dur' as string]: `${durationSec}s` }}
    >
      {[0, 1].map((dupIdx) => (
        <div
          key={dupIdx}
          aria-hidden={dupIdx === 1}
          className={`flex shrink-0 items-center gap-3 pr-3 animate-tm-marquee ${
            reverse ? '[animation-direction:reverse]' : ''
          } ${pauseOnHover ? 'group-hover:[animation-play-state:paused]' : ''}`.trim()}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
