import { type MotionValue, m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { type RefObject, useMemo, useRef } from 'react';

export type SvgScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

export interface SvgDrawOnScrollProps {
  className?: string;
  container?: RefObject<HTMLElement | null>;
  offset?: SvgScrollOffset;
  once?: boolean;
  path?: string;
  paths?: string[];
  stroke?: string;
  strokeWidth?: number;
  viewBox?: string;
}

const SPRING_CONFIG = { damping: 28, mass: 0.4, stiffness: 240 } as const;
const DEFAULT_OFFSET: SvgScrollOffset = ['start 0.9', 'end 0.55'];
const clampUnit = (v: number) => Math.min(1, Math.max(0, v));

function DrawPath({
  d,
  progress,
  range,
  stroke,
  strokeWidth,
  reduced,
}: {
  d: string;
  progress: MotionValue<number>;
  range: [number, number];
  stroke: string;
  strokeWidth: number;
  reduced: boolean;
}) {
  const pathLength = useTransform(progress, range, reduced ? [1, 1] : [0, 1]);

  return (
    <m.path
      d={d}
      fill="none"
      pathLength={1}
      stroke={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      style={{ pathLength }}
    />
  );
}

/**
 * Scroll-driven SVG stroke drawing.
 * Adapted from SmoothUI (`svg-draw-on-scroll`).
 */
export function SvgDrawOnScroll({
  path,
  paths,
  viewBox = '0 0 240 90',
  strokeWidth = 2,
  stroke = 'currentColor',
  offset = DEFAULT_OFFSET,
  container,
  once = true,
  className = '',
}: SvgDrawOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const maxProgressRef = useRef(0);

  const pathList = useMemo(() => {
    if (paths && paths.length > 0) return paths;
    return path ? [path] : [];
  }, [paths, path]);

  const { scrollYProgress } = useScroll({ container, offset, target: ref });
  const baseSpring = useSpring(scrollYProgress, SPRING_CONFIG);

  const progress = useTransform(baseSpring, (latest) => {
    const unit = clampUnit(latest * 1.4);
    if (!once) return unit;
    maxProgressRef.current = Math.max(maxProgressRef.current, unit);
    return maxProgressRef.current;
  });

  const count = Math.max(1, pathList.length);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <svg viewBox={viewBox} className="w-full h-full overflow-visible">
        {pathList.map((d, idx) => (
          <DrawPath
            key={idx}
            d={d}
            progress={progress}
            range={[idx / count, (idx + 1) / count]}
            stroke={stroke}
            strokeWidth={strokeWidth}
            reduced={shouldReduceMotion}
          />
        ))}
      </svg>
    </div>
  );
}
