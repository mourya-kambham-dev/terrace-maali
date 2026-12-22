import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

export interface TimeMachineStackItem {
  content: ReactNode;
  id: string;
}

export interface TimeMachineStackProps {
  className?: string;
  depth?: number;
  index?: number;
  items: TimeMachineStackItem[];
  offsetY?: number;
  onIndexChange?: (index: number) => void;
  perspective?: number;
  scaleStep?: number;
  visibleCount?: number;
}

const FORWARD = 1;
const BACKWARD = -1;
const EXIT_ENTER_TRANSITION = {
  duration: 0.25,
  ease: [0.23, 1, 0.32, 1] as const,
};

const clampIndex = (value: number, max: number) => Math.min(Math.max(value, 0), max);
const toTransform = (y: number, z: number, scale: number) =>
  `translateY(${y}px) translateZ(${z}px) scale(${scale})`;

/**
 * Interactive 3D-perspective card stack with keyboard & swipe support.
 * Adapted from SmoothUI (`time-machine-stack`).
 */
export function TimeMachineStack({
  className = '',
  depth = 46,
  index,
  items,
  offsetY = 28,
  onIndexChange,
  perspective = 1400,
  scaleStep = 0.045,
  visibleCount = 4,
}: TimeMachineStackProps) {
  const shouldReduceMotion = useReducedMotion();
  const listboxId = useId();
  const lastIndex = Math.max(items.length - 1, 0);
  const isControlled = index !== undefined;
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIndex = clampIndex(isControlled ? (index as number) : internalIndex, lastIndex);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragOriginRef = useRef<number | null>(null);
  const previousIndexRef = useRef(currentIndex);
  const directionRef = useRef(FORWARD);

  if (previousIndexRef.current !== currentIndex) {
    directionRef.current = currentIndex > previousIndexRef.current ? FORWARD : BACKWARD;
    previousIndexRef.current = currentIndex;
  }
  const direction = directionRef.current;

  const goTo = useCallback(
    (next: number) => {
      const clamped = clampIndex(next, lastIndex);
      if (clamped === currentIndex) return;
      if (!isControlled) setInternalIndex(clamped);
      onIndexChange?.(clamped);
    },
    [currentIndex, isControlled, lastIndex, onIndexChange]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let locked = false;
    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 16 || locked) return;
      const next = currentIndex + (event.deltaY > 0 ? FORWARD : BACKWARD);
      if (next < 0 || next > lastIndex) return;
      event.preventDefault();
      locked = true;
      goTo(next);
      window.setTimeout(() => {
        locked = false;
      }, 220);
    };
    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [currentIndex, goTo, lastIndex]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(currentIndex + FORWARD);
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(currentIndex + BACKWARD);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(lastIndex);
      }
    },
    [currentIndex, goTo, lastIndex]
  );

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    dragOriginRef.current = event.clientY;
  }, []);

  const handlePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const origin = dragOriginRef.current;
      dragOriginRef.current = null;
      if (origin === null) return;
      const delta = origin - event.clientY;
      if (Math.abs(delta) < 42) return;
      goTo(currentIndex + (delta > 0 ? FORWARD : BACKWARD));
    },
    [currentIndex, goTo]
  );

  const getPanelState = useCallback(
    (pos: number) => {
      if (shouldReduceMotion) {
        return { opacity: pos === 0 ? 1 : 0, transform: toTransform(0, 0, 1) };
      }
      if (pos < 0) {
        return {
          opacity: 0,
          transform: toTransform(offsetY * 2, depth * 2, 1 + scaleStep * 2),
        };
      }
      return {
        opacity: pos >= visibleCount ? 0 : 1,
        transform: toTransform(-pos * offsetY, -pos * depth, 1 - pos * scaleStep),
      };
    },
    [depth, offsetY, scaleStep, shouldReduceMotion, visibleCount]
  );

  const visibleItems = items
    .slice(currentIndex, currentIndex + visibleCount)
    .map((item, pos) => ({ item, pos }));
  const frontItem = visibleItems[0]?.item;
  const reservedTop = shouldReduceMotion ? 0 : Math.max(visibleCount - 1, 0) * offsetY;

  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { bounce: 0.1, duration: 0.28, type: 'spring' as const };

  const exitState = direction === FORWARD ? getPanelState(-1) : getPanelState(visibleCount);

  return (
    <div className={`flex w-full flex-col items-center gap-3 ${className}`}>
      <div
        aria-activedescendant={frontItem ? `${listboxId}-${frontItem.id}` : undefined}
        aria-label="Garden timeline stages"
        className="relative w-full flex-1 touch-none select-none rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
        id={listboxId}
        onKeyDown={handleKeyDown}
        onPointerCancel={() => {
          dragOriginRef.current = null;
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        ref={containerRef}
        role="listbox"
        style={{
          perspective: shouldReduceMotion ? undefined : perspective,
          touchAction: 'none',
        }}
        tabIndex={0}
      >
        {/* Intrinsic aspect-ratio + headroom spacer so absolute panels never collapse to 0px */}
        <div aria-hidden="true" className="invisible pointer-events-none w-full" style={{ paddingTop: reservedTop }}>
          <div className="aspect-[16/10] w-full" />
        </div>
        <AnimatePresence initial={false}>
          {visibleItems
            .slice()
            .reverse()
            .map(({ item, pos }) => {
              const state = getPanelState(pos);
              const isFront = pos === 0;
              return (
                <m.div
                  animate={{ opacity: state.opacity, transform: state.transform }}
                  aria-selected={isFront}
                  className="absolute inset-x-0 bottom-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_18px_45px_-20px_rgba(0,0,0,0.45)]"
                  exit={{
                    opacity: 0,
                    transform: exitState.transform,
                    transition: shouldReduceMotion ? { duration: 0 } : EXIT_ENTER_TRANSITION,
                  }}
                  id={`${listboxId}-${item.id}`}
                  initial={
                    direction === FORWARD ? getPanelState(visibleCount) : getPanelState(-1)
                  }
                  key={item.id}
                  role="option"
                  style={{ top: reservedTop, zIndex: visibleCount - pos }}
                  transition={transition}
                >
                  {item.content}
                </m.div>
              );
            })}
        </AnimatePresence>
      </div>
      <div aria-live="polite" className="sr-only">
        {frontItem ? `Stage ${currentIndex + 1} of ${items.length}` : 'No items'}
      </div>
    </div>
  );
}
