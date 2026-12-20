import { m, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Soft drifting golden-hour sunbeams for the opening terrace hero.
 */
export function HeroLightRays() {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 right-[-10%] w-[560px] h-[560px] rounded-full bg-[#EDAE1C]/18 blur-[120px]" />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Primary angled golden-hour ray */}
      <m.div
        animate={{
          opacity: [0.35, 0.6, 0.35],
          rotate: [-18, -14, -18],
          scale: [1, 1.06, 1],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top right' }}
        className="absolute -top-24 right-[6%] w-[340px] sm:w-[460px] h-[125%] bg-gradient-to-b from-[#FFDC80]/25 via-[#EDAE1C]/10 to-transparent blur-3xl"
      />
      {/* Secondary softer warm ray */}
      <m.div
        animate={{
          opacity: [0.2, 0.42, 0.2],
          rotate: [-26, -21, -26],
          x: [0, 18, 0],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        style={{ transformOrigin: 'top right' }}
        className="absolute -top-32 right-[22%] w-[200px] sm:w-[280px] h-[115%] bg-gradient-to-b from-[#FFDC80]/18 via-[#EDAE1C]/6 to-transparent blur-2xl"
      />
    </div>
  );
}

/**
 * Cursor-tracked radial spotlight for hero path cards.
 */
export function HeroCardSpotlight({
  size = 280,
  colorClassName = 'from-[#EDAE1C]/30 via-[#EDAE1C]/14 to-transparent',
}: {
  size?: number;
  colorClassName?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const mouseX = useSpring(0, { bounce: 0 });
  const mouseY = useSpring(0, { bounce: 0 });
  const left = useTransform(mouseX, (x) => `${x - size / 2}px`);
  const top = useTransform(mouseY, (y) => `${y - size / 2}px`);

  const onMove = useCallback(
    (e: MouseEvent) => {
      const parent = ref.current?.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY]
  );

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent || shouldReduceMotion) return;
    const ctrl = new AbortController();
    parent.addEventListener('mousemove', onMove, { signal: ctrl.signal });
    parent.addEventListener('mouseenter', () => setHovered(true), { signal: ctrl.signal });
    parent.addEventListener('mouseleave', () => setHovered(false), { signal: ctrl.signal });
    return () => ctrl.abort();
  }, [onMove, shouldReduceMotion]);

  if (shouldReduceMotion) return null;

  return (
    <m.div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] blur-xl transition-opacity duration-200 ${colorClassName} ${
        hovered ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ width: size, height: size, left, top }}
    />
  );
}
