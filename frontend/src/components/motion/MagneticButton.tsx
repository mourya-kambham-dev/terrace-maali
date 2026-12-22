import { m, useReducedMotion, useSpring } from 'framer-motion';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
  radius?: number;
  springConfig?: { duration?: number; bounce?: number };
  className?: string;
}

/**
 * Tactile magnetic button for primary editorial CTAs.
 * Adapted from SmoothUI (`magnetic-button`).
 */
export function MagneticButton({
  children,
  strength = 0.28,
  radius = 140,
  springConfig = { bounce: 0.12, duration: 0.38 },
  disabled = false,
  className = '',
  type = 'button',
  ...props
}: MagneticButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isHoverDevice, setIsHoverDevice] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reach = Math.max(0, radius);

  const x = useSpring(0, {
    bounce: springConfig.bounce ?? 0.12,
    duration: springConfig.duration ?? 0.38,
  });
  const y = useSpring(0, {
    bounce: springConfig.bounce ?? 0.12,
    duration: springConfig.duration ?? 0.38,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setIsHoverDevice(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsHoverDevice(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isEffectDisabled = disabled || shouldReduceMotion || !isHoverDevice;

  useEffect(() => {
    if (isEffectDisabled || reach === 0) {
      x.jump(0);
      y.jump(0);
    }
  }, [isEffectDisabled, reach, x, y]);

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (isEffectDisabled || reach === 0 || !wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const dist = Math.hypot(dx, dy);
      const proximity = Math.max(0, 1 - dist / reach);
      x.set(dx * strength * proximity);
      y.set(dy * strength * proximity);
    },
    [isEffectDisabled, reach, strength, x, y]
  );

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <m.div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={isEffectDisabled ? undefined : { x, y }}
      className="inline-block"
    >
      <button type={type} disabled={disabled} className={className} {...props}>
        {children}
      </button>
    </m.div>
  );
}
