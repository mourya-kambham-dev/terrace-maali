import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { type RefObject, useRef } from 'react';

export type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

export type ScrollImageRevealMask = 'wipe' | 'curtain' | 'circle' | 'scale';
export type ScrollImageRevealDirection = 'left' | 'right' | 'up' | 'down';

export interface ScrollImageRevealProps {
  alt: string;
  className?: string;
  container?: RefObject<HTMLElement | null>;
  direction?: ScrollImageRevealDirection;
  mask?: ScrollImageRevealMask;
  offset?: ScrollOffset;
  once?: boolean;
  parallax?: number;
  rounded?: string;
  src: string;
  loading?: 'eager' | 'lazy';
}

const SPRING_CONFIG = { damping: 32, mass: 0.4, stiffness: 260 } as const;
const DEFAULT_OFFSET: ScrollOffset = ['start 0.92', 'end 0.58'];
const NO_CLIP = 'inset(0% 0% 0% 0%)';
const clampUnit = (v: number) => Math.min(1, Math.max(0, v));

function buildClipPath(
  mask: ScrollImageRevealMask,
  direction: ScrollImageRevealDirection,
  progress: number
): string {
  const hiddenPercent = clampUnit(1 - progress) * 100;
  if (mask === 'wipe') {
    return direction === 'right'
      ? `inset(0% 0% 0% ${hiddenPercent}%)`
      : `inset(0% ${hiddenPercent}% 0% 0%)`;
  }
  if (mask === 'curtain') {
    return direction === 'down'
      ? `inset(${hiddenPercent}% 0% 0% 0%)`
      : `inset(0% 0% ${hiddenPercent}% 0%)`;
  }
  if (mask === 'circle') {
    return `circle(${clampUnit(progress) * 90}% at 50% 50%)`;
  }
  return NO_CLIP;
}

/**
 * Scroll-linked masked image reveal with overscan counter-parallax.
 * Adapted from SmoothUI (`scroll-image-reveal`).
 */
export function ScrollImageReveal({
  src,
  alt,
  mask = 'curtain',
  direction = 'up',
  parallax = 44,
  offset = DEFAULT_OFFSET,
  container,
  once = true,
  rounded = 'rounded-2xl',
  className = '',
  loading = 'eager',
}: ScrollImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const maxRevealRef = useRef(0);

  const { scrollYProgress } = useScroll({ container, offset, target: ref });
  const baseSpring = useSpring(scrollYProgress, SPRING_CONFIG);

  const revealProgress = useTransform(baseSpring, (latest) => {
    const scaled = clampUnit(latest * 2.4);
    if (!once) return scaled;
    maxRevealRef.current = Math.max(maxRevealRef.current, scaled);
    return maxRevealRef.current;
  });

  const clipPath = useTransform(revealProgress, (latest) =>
    shouldReduceMotion || mask === 'scale' ? NO_CLIP : buildClipPath(mask, direction, latest)
  );

  const scale = useTransform(revealProgress, (latest) =>
    shouldReduceMotion || mask !== 'scale' ? 1 : 1.12 + (1 - 1.12) * clampUnit(latest)
  );

  const overscan = shouldReduceMotion ? 0 : Math.abs(parallax);
  const parallaxY = useTransform(baseSpring, (latest) =>
    shouldReduceMotion ? 0 : (1 - 2 * clampUnit(latest)) * parallax
  );

  return (
    <m.div
      ref={ref}
      className={`relative overflow-hidden ${rounded} ${className}`}
      style={{ clipPath }}
    >
      <m.img
        alt={alt}
        src={src}
        loading={loading}
        decoding="async"
        className="absolute inset-x-0 w-full object-cover"
        style={{
          height: `calc(100% + ${overscan * 2}px)`,
          scale,
          top: -overscan,
          y: parallaxY,
        }}
      />
    </m.div>
  );
}
