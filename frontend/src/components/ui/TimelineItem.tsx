import { MaterialIcon } from '../MaterialIcon';

interface TimelineItemProps {
  dayBadge: string;
  title: string;
  description: string;
  checked: boolean;
  isCurrent?: boolean;
  plantChips?: string[];
  onToggle: () => void;
}

/** Vertical timeline milestone row with 44px tap target and plant chips. */
export function TimelineItem({
  dayBadge,
  title,
  description,
  checked,
  isCurrent = false,
  plantChips = [],
  onToggle,
}: TimelineItemProps) {
  return (
    <div className="relative pl-8 pb-5 last:pb-0">
      {/* Vertical connector line */}
      <span
        aria-hidden="true"
        className="absolute left-[11px] top-6 bottom-0 w-[2px] bg-border"
      />
      {/* Node dot */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1.5 w-6 h-6 rounded-full border-2 inline-flex items-center justify-center ${
          checked
            ? 'bg-secondary border-secondary text-on-secondary'
            : isCurrent
              ? 'bg-primary border-primary text-on-primary'
              : 'bg-surface border-border text-text-muted'
        }`}
      >
        <MaterialIcon name={checked ? 'check' : 'circle'} size={checked ? 14 : 8} />
      </span>

      <button
        type="button"
        onClick={onToggle}
        className={`w-full min-h-[44px] text-left rounded-2xl p-4 border transition-colors ${
          checked
            ? 'bg-surface/70 border-border opacity-75'
            : isCurrent
              ? 'bg-surface border-2 border-selected-border shadow-soft'
              : 'bg-surface border-border hover:border-selected-border shadow-soft'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="font-mono text-[12px] font-semibold text-accent-text">
            {dayBadge}
          </span>
          {isCurrent && !checked && (
            <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-[11px]">
              Next up
            </span>
          )}
          {plantChips.map((chip) => (
            <span
              key={chip}
              className="px-2 py-0.5 rounded-full bg-raised border border-border font-label text-[11px] text-text-primary"
            >
              {chip}
            </span>
          ))}
        </div>
        <div
          className={`font-headline text-[17px] text-text-primary leading-snug ${
            checked ? 'line-through' : ''
          }`}
        >
          {title}
        </div>
        <p className="font-body text-[14px] text-text-muted leading-relaxed mt-1">
          {description}
        </p>
      </button>
    </div>
  );
}
