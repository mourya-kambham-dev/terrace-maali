import { type MotionValue, m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { type RefObject, useRef } from 'react';

export interface ScrollRevealParagraphProps {
  className?: string;
  paragraph: string;
  ghostClassName?: string;
  activeClassName?: string;
}

/**
 * Scroll-scrubbed word-by-word editorial reveal.
 * Adapted from SmoothUI (`scroll-reveal-paragraph`).
 */
export function ScrollRevealParagraph({
  paragraph,
  className = '',
  ghostClassName = 'text-main/15',
  activeClassName = 'text-main',
}: ScrollRevealParagraphProps) {
  const container = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();

  return (
    <p className={className} ref={container}>
      <span className={reduced ? activeClassName : 'sr-only'}>{paragraph}</span>
      {reduced ? null : (
        <ScrollWords
          paragraph={paragraph}
          target={container}
          ghostClassName={ghostClassName}
          activeClassName={activeClassName}
        />
      )}
    </p>
  );
}

function ScrollWords({
  paragraph,
  target,
  ghostClassName,
  activeClassName,
}: {
  paragraph: string;
  target: RefObject<HTMLParagraphElement | null>;
  ghostClassName: string;
  activeClassName: string;
}) {
  const { scrollYProgress } = useScroll({
    offset: ['start 0.9', 'start 0.35'],
    target,
  });

  const words = paragraph.split(' ');
  return (
    <span aria-hidden="true">
      {words.map((word, pos) => {
        const start = pos / words.length;
        const end = start + 1 / words.length;
        return (
          <Word
            key={`${pos}-${word.slice(0, 3)}`}
            progress={scrollYProgress}
            range={[start, end]}
            ghostClassName={ghostClassName}
            activeClassName={activeClassName}
          >
            {word}
          </Word>
        );
      })}
    </span>
  );
}

function Word({
  children,
  progress,
  range,
  ghostClassName,
  activeClassName,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  ghostClassName: string;
  activeClassName: string;
}) {
  const opacity = useTransform(progress, range, [0, 1]);

  return (
    <span className="relative mr-[0.26em] inline-block">
      <span className={ghostClassName}>{children}</span>
      <m.span className={`absolute inset-0 ${activeClassName}`} style={{ opacity }}>
        {children}
      </m.span>
    </span>
  );
}
