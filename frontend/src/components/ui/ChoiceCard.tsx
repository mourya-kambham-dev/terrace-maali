import React from 'react';
import { MaterialIcon } from '../MaterialIcon';

interface ChoiceCardProps {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

/** Selected state: Terracotta border + check icon. */
export function ChoiceCard({
  selected,
  onClick,
  children,
  className = '',
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`relative text-left rounded-2xl p-4 min-h-[44px] transition-all ${
        selected
          ? 'bg-surface border-2 border-selected-border shadow-soft'
          : 'bg-surface border border-border hover:border-selected-border shadow-soft'
      } ${className}`}
    >
      {selected && (
        <span className="absolute top-3 right-3 text-primary">
          <MaterialIcon name="check_circle" size={18} filled />
        </span>
      )}
      {children}
    </button>
  );
}
