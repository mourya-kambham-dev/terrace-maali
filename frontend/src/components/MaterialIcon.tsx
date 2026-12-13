import type { HTMLAttributes } from 'react';

interface MaterialIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  name: string;
  size?: number;
  filled?: boolean;
  weight?: 300 | 400 | 500 | 600 | 700;
}

export function MaterialIcon({
  name,
  size = 20,
  filled = false,
  weight = 500,
  className = '',
  style,
  'aria-hidden': ariaHidden,
  ...rest
}: MaterialIconProps) {
  const isHidden = ariaHidden ?? !rest['aria-label'];
  return (
    <span
      aria-hidden={isHidden}
      className={`material-symbols-outlined select-none leading-none inline-flex items-center justify-center shrink-0 ${className}`}
      style={{
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' 24`,
        ...style,
      }}
      {...rest}
    >
      {name}
    </span>
  );
}
