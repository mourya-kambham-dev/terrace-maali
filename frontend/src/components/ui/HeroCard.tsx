import React from 'react';

interface HeroCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Single dark focal card per screen (Teal 800 in Bright, Teal 700 in Dark)
 * carrying key numerals in Marigold 200/300.
 */
export function HeroCard({ children, className = '' }: HeroCardProps) {
  return (
    <article
      className={`bg-hero-bg text-hero-text border border-hero-border rounded-3xl shadow-soft p-5 sm:p-6 ${className}`}
    >
      {children}
    </article>
  );
}
