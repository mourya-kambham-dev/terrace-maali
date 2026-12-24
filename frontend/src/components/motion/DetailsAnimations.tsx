import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import React, { RefObject, useMemo } from 'react';
import { MaterialIcon } from '../MaterialIcon';

interface ButtonBaseProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
}

/**
 * details.so button-01: Slide Text Button
 * Uses CSS `text-shadow: 0 2em 0 currentColor` inside an overflow-hidden wrapper.
 */
export function SlideTextButton({
  children,
  onClick,
  className = '',
  type = 'button',
  variant = 'solid',
  ariaLabel,
}: ButtonBaseProps & { variant?: 'solid' | 'ghost' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`tm-btn-slide rounded-full font-label text-[13.5px] font-semibold ${
        variant === 'ghost' ? 'tm-btn-slide--ghost' : ''
      } ${className}`}
    >
      <span className="tm-btn-slide__wrap">
        <span className="tm-btn-slide__text">{children}</span>
      </span>
    </button>
  );
}

/**
 * details.so button-02: Arrow Reveal Button
 * Pill button whose inner bar shrinks as a 48px circular arrow badge scales in.
 */
export function ArrowRevealButton({
  children,
  onClick,
  className = '',
  pillClassName = 'bg-btn-primary-bg text-btn-primary-text',
  circleClassName = 'bg-btn-primary-bg text-btn-primary-text',
  type = 'button',
}: ButtonBaseProps & { pillClassName?: string; circleClassName?: string }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`tm-btn-arrow font-label text-[14px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
    >
      <span className={`tm-btn-arrow__inner ${pillClassName}`}>
        {children}
      </span>
      <span className={`tm-btn-arrow__circle ${circleClassName}`} aria-hidden="true">
        <span className="tm-btn-arrow__icon">
          <MaterialIcon name="arrow_forward" size={18} weight={600} />
        </span>
      </span>
    </button>
  );
}

/**
 * details.so button-04: Color Fill Button
 * Dual pseudo-element background (base shrinks, fill slides up) + downward text-shadow swap.
 */
export function ColorFillButton({
  children,
  onClick,
  className = '',
  type = 'button',
  baseColor = '#0E322F',
  hoverColor = '#AE3721',
}: ButtonBaseProps & { baseColor?: string; hoverColor?: string }) {
  return (
    <button
      type={type}
      onClick={onClick}
      style={
        {
          '--tm-fill-base': baseColor,
          '--tm-fill-hover': hoverColor,
        } as React.CSSProperties
      }
      className={`tm-btn-fill rounded-full px-6 py-3 font-label text-[13.5px] font-semibold text-white ${className}`}
    >
      <span className="tm-btn-fill__wrap">
        <span className="tm-btn-fill__text">{children}</span>
      </span>
    </button>
  );
}

/**
 * details.so text-reveal-02: Fade In Text Reveal
 * Pure opacity fade (0.1 -> 1) staggered word-by-word on scroll.
 */
export function FadeInTextReveal({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const words = useMemo(() => text.split(/\s+/), [text]);

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <m.span
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.03,
          },
        },
      }}
      className={className}
    >
      {words.map((word, idx) => (
        <m.span
          key={`${word}-${idx}`}
          variants={{
            hidden: { opacity: 0.15 },
            visible: {
              opacity: 1,
              transition: { duration: 0.14, ease: [0.25, 0.46, 0.45, 0.94] },
            },
          }}
          className="inline-block mr-[0.26em]"
        >
          {word}
        </m.span>
      ))}
    </m.span>
  );
}

/**
 * details.so section-transition-01: Parallax Transition (for landing pages)
 * Scrubbed vertical parallax + subtle overlay against the next sibling section.
 */
export function ParallaxSection({
  children,
  nextSectionRef,
  yOffset = 180,
  overlayOpacity = 0.28,
  className = '',
}: {
  children: React.ReactNode;
  nextSectionRef: RefObject<HTMLElement | null>;
  yOffset?: number;
  overlayOpacity?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: nextSectionRef,
    offset: ['start end', 'start start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, yOffset]);
  const scrimOpacity = useTransform(scrollYProgress, [0, 1], [0, overlayOpacity]);

  if (shouldReduceMotion) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  return (
    <m.div style={{ y }} className={`relative will-change-transform ${className}`}>
      {children}
      <m.div
        style={{ opacity: scrimOpacity }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0A1615] z-20"
      />
    </m.div>
  );
}
