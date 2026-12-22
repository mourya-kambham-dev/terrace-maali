import { AnimatePresence, m, Transition, useReducedMotion } from 'framer-motion';
import { Children, cloneElement, ReactElement, useEffect, useId, useState } from 'react';

export interface AnimatedBackgroundProps {
  children:
    | ReactElement<{ 'data-id': string; className?: string; children?: React.ReactNode }>[]
    | ReactElement<{ 'data-id': string; className?: string; children?: React.ReactNode }>;
  defaultValue?: string;
  onValueChange?: (newActiveId: string | null) => void;
  className?: string;
  transition?: Transition;
  enableHover?: boolean;
}

const DEFAULT_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

/**
 * Shared-element sliding highlight pill for nav items, tabs, and filter chips.
 * Adapted from motion-primitives AnimatedBackground for LazyMotion (m.*).
 */
export function AnimatedBackground({
  children,
  defaultValue,
  onValueChange,
  className = '',
  transition = DEFAULT_SPRING,
  enableHover = false,
}: AnimatedBackgroundProps) {
  const [activeId, setActiveId] = useState<string | null>(defaultValue ?? null);
  const uniqueId = useId();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (defaultValue !== undefined) {
      setActiveId(defaultValue);
    }
  }, [defaultValue]);

  const handleSetActiveId = (id: string | null) => {
    setActiveId(id);
    onValueChange?.(id);
  };

  return (
    <>
      {Children.map(children, (child, index) => {
        const id = child.props['data-id'];
        const isActive = activeId === id;

        const interactionProps = enableHover
          ? {
              onMouseEnter: () => handleSetActiveId(id),
              onMouseLeave: () => handleSetActiveId(null),
            }
          : {
              onClick: () => handleSetActiveId(id),
            };

        return cloneElement(
          child,
          {
            key: id ?? index,
            className: `relative inline-flex ${child.props.className ?? ''}`.trim(),
            'data-checked': isActive ? 'true' : 'false',
            ...interactionProps,
          } as Record<string, unknown>,
          <>
            <AnimatePresence initial={false}>
              {isActive && (
                <m.div
                  layoutId={shouldReduceMotion ? undefined : `bg-${uniqueId}`}
                  className={`pointer-events-none absolute inset-0 ${className}`.trim()}
                  transition={shouldReduceMotion ? { duration: 0 } : transition}
                  initial={shouldReduceMotion ? false : { opacity: defaultValue ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              )}
            </AnimatePresence>
            <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
              {child.props.children}
            </span>
          </>
        );
      })}
    </>
  );
}
