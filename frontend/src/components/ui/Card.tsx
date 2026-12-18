import React from 'react';

interface CardProps {
  children: React.ReactNode;
  tone?: 'surface' | 'raised';
  className?: string;
}

/** Standard 20px-radius surface card with soft elevation. */
export function Card({ children, tone = 'surface', className = '' }: CardProps) {
  const bg = tone === 'raised' ? 'bg-raised' : 'bg-surface';
  return (
    <div className={`${bg} border border-border rounded-2xl shadow-soft ${className}`}>
      {children}
    </div>
  );
}
