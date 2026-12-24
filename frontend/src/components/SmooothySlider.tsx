import Core from 'smooothy';
import { ReactNode, useEffect, useRef } from 'react';
import { MaterialIcon } from './MaterialIcon';

interface SmooothySliderProps {
  children: (activeIndex: number) => ReactNode;
  itemCount: number;
  activeIndex: number;
  onSlideChange?: (index: number) => void;
  className?: string;
  infinite?: boolean;
  snap?: boolean;
  centered?: boolean;
}

/**
 * Inertia-driven horizontal slider modeled after smooothy.federic.ooo/examples:
 * center-snap padding, crisp active slide border, 40px round prev/next controls,
 * and accessible 20px dot hit targets.
 */
export function SmooothySlider({
  children,
  itemCount,
  activeIndex,
  onSlideChange,
  className = '',
  infinite = false,
  snap = true,
  centered = true,
}: SmooothySliderProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<Core | null>(null);
  const onSlideChangeRef = useRef(onSlideChange);
  onSlideChangeRef.current = onSlideChange;

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || itemCount === 0) return;

    const slider = new Core(el, {
      infinite,
      snap,
      lerpFactor: 0.22,
      dragSensitivity: 0.0045,
      scrollInput: false,
      onSlideChange: (current) => {
        onSlideChangeRef.current?.(current);
      },
    });
    sliderRef.current = slider;

    let rafId = 0;
    const loop = () => {
      slider.update();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      slider.destroy();
      sliderRef.current = null;
    };
  }, [itemCount, infinite, snap]);

  useEffect(() => {
    if (sliderRef.current && activeIndex >= 0 && activeIndex < itemCount) {
      if (sliderRef.current.currentSlide !== activeIndex) {
        sliderRef.current.goToIndex(activeIndex);
      }
    }
  }, [activeIndex, itemCount]);

  return (
    <div className={`relative flex flex-col gap-3 ${className}`}>
      <div className="relative">
        <div
          ref={wrapperRef}
          className={`flex overflow-x-hidden py-2 cursor-grab active:cursor-grabbing select-none touch-pan-y ${
            centered ? 'px-[10%] md:px-[28%]' : ''
          }`}
        >
          {children(activeIndex)}
        </div>

        {itemCount > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous setup"
              onClick={() => sliderRef.current?.goToPrev()}
              className="hidden sm:inline-flex absolute left-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-surface border border-border hover:border-primary text-text-primary items-center justify-center transition-colors shadow-sm"
            >
              <MaterialIcon name="chevron_left" size={20} />
            </button>
            <button
              type="button"
              aria-label="Next setup"
              onClick={() => sliderRef.current?.goToNext()}
              className="hidden sm:inline-flex absolute right-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-surface border border-border hover:border-primary text-text-primary items-center justify-center transition-colors shadow-sm"
            >
              <MaterialIcon name="chevron_right" size={20} />
            </button>
          </>
        )}
      </div>

      {itemCount > 1 && (
        <div className="flex items-center justify-center gap-1">
          {Array.from({ length: itemCount }).map((_, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Go to setup ${idx + 1}`}
                aria-pressed={isActive}
                onClick={() => {
                  sliderRef.current?.goToIndex(idx);
                  onSlideChangeRef.current?.(idx);
                }}
                className="flex size-4 md:size-5 cursor-pointer items-center justify-center transition-opacity hover:opacity-75"
              >
                <span
                  className={`block rounded-full transition-all duration-200 ${
                    isActive
                      ? 'w-4 h-2 bg-primary'
                      : 'w-2 h-2 bg-border'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
