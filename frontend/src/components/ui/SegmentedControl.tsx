import { MaterialIcon } from '../MaterialIcon';

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
  icon?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}

/** Active tab / segment uses Teal (`bg-secondary text-on-secondary`). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-raised border border-border"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`min-h-[44px] px-4 py-1.5 rounded-xl font-label text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors ${
              active
                ? 'bg-secondary text-on-secondary shadow-soft'
                : 'text-text-primary hover:bg-surface'
            }`}
          >
            {opt.icon && <MaterialIcon name={opt.icon} size={16} />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
