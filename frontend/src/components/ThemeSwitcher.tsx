import { useLang } from '../context/LangContext';
import { ThemeMode, useTheme } from '../context/ThemeContext';
import { MaterialIcon } from './MaterialIcon';

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const { theme, setTheme } = useTheme();

  const options: { id: ThemeMode; label: string; iconName: string }[] = [
    { id: 'bright', label: t.nav.themeBright, iconName: 'wb_sunny' },
    { id: 'dark', label: t.nav.themeDark, iconName: 'dark_mode' },
  ];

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
            onClick={() => setTheme(id)}
            className={`${
              compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-[12px]'
            } rounded-full font-label inline-flex items-center gap-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text ${
              isActive
                ? 'bg-surface text-main border border-line shadow-sm'
                : 'text-text-muted hover:text-main'
            }`}
          >
            <MaterialIcon
              name={iconName}
              size={compact ? 14 : 15}
              filled={isActive}
              className={isActive ? 'text-icon-gold' : ''}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
