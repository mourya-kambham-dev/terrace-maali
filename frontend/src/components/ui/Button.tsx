import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

/**
 * Standard design-system button (44px min tap target, 12px radius).
 * Primary = Terracotta fill + white text (use once per view).
 */
export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'min-h-[44px] px-4 py-2 rounded-xl font-label text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text disabled:opacity-50';
  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-primary text-on-primary hover:bg-primary-hover shadow-soft',
    secondary:
      'bg-secondary text-on-secondary hover:bg-secondary-hover shadow-soft',
    ghost:
      'bg-surface border border-border text-text-primary hover:border-selected-border',
  };

  return (
    <button
      type="button"
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
