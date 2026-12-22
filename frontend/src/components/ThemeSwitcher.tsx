import { m, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import { flushSync } from 'react-dom';
import { useLang } from '../context/LangContext';
import { ThemeMode, useTheme } from '../context/ThemeContext';
import { MaterialIcon } from './MaterialIcon';

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
  };
};

const PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 32,
};

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const { theme, setTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const pillId = useId();

  const options: { id: ThemeMode; label: string; iconName: string }[] = [
    { id: 'bright', label: t.nav.themeBright, iconName: 'wb_sunny' },
    { id: 'dark', label: t.nav.themeDark, iconName: 'dark_mode' },
  ];

  const handleSelect = (next: ThemeMode, event: React.MouseEvent<HTMLButtonElement>) => {
    if (next === theme) return;

    const doc = document as DocumentWithViewTransition;
    if (shouldReduceMotion || typeof doc.startViewTransition !== 'function') {
      setTheme(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
    const toX = `${(cx / vw) * 100}%`;
    const toY = `${(cy / vh) * 100}%`;
    const toRadius = `${(maxRadius / (Math.hypot(vw, vh) / Math.SQRT2)) * 100}%`;
    const clipFrom = `circle(0% at ${toX} ${toY})`;
    const clipTo = `circle(${toRadius} at ${toX} ${toY})`;

    const root = document.documentElement;
    root.dataset.themeVt = 'active';
    root.style.setProperty('--tm-vt-clip-from', clipFrom);

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setTheme(next);
      });
      root.setAttribute('data-theme', next);
    });

    const cleanup = () => {
      delete root.dataset.themeVt;
      root.style.removeProperty('--tm-vt-clip-from');
    };

    transition.ready
      .then(() => {
        const anim = root.animate(
          {
            clipPath: [clipFrom, clipTo],
          },
          {
            duration: 580,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'both',
            pseudoElement: '::view-transition-new(root)',
          }
        );
        anim.finished.finally(cleanup);
      })
      .catch(cleanup);
  };

  return (
    <div
      role="radiogroup"
      aria-label={t.nav.themeGroupLabel}
      className="inline-flex items-center gap-0.5 p-0.5 sm:p-1 rounded-full bg-raised border border-line"
    >
      {options.map(({ id, label, iconName }) => {
        const isActive = theme === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={(e) => handleSelect(id, e)}
            className={`relative ${
              compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-[12px]'
            } rounded-full font-label inline-flex items-center gap-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text ${
              isActive ? 'text-main' : 'text-text-muted hover:text-main'
            }`}
          >
            {isActive && (
              <m.span
                layoutId={shouldReduceMotion ? undefined : `theme-pill-${pillId}`}
                transition={shouldReduceMotion ? { duration: 0 } : PILL_SPRING}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-surface border border-line shadow-sm"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1">
              <MaterialIcon
                name={iconName}
                size={compact ? 14 : 15}
                filled={isActive}
                className={isActive ? 'text-icon-gold' : ''}
              />
              <span>{label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
