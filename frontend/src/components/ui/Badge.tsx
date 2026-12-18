import React from 'react';

export type BadgeTone = 'sun' | 'shade' | 'neutral';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

/** Semantic status/sunlight badge (Full Sun = Marigold, Partial Shade = Teal). */
export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  const tones: Record<BadgeTone, string> = {
    sun: 'bg-badge-sun-bg text-badge-sun-text',
    shade: 'bg-badge-shade-bg text-badge-shade-text',
    neutral: 'bg-raised border border-border text-text-primary',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-[12px] ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
