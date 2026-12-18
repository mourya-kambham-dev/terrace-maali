import { MaterialIcon } from '../MaterialIcon';

interface StepperProps {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  label: string;
}

/** 44px-tap-target quantity stepper with tabular numerals. */
export function Stepper({ value, onDecrement, onIncrement, label }: StepperProps) {
  return (
    <div
      className="inline-flex items-center rounded-xl bg-raised border border-border overflow-hidden"
      aria-label={label}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label={`Decrease ${label}`}
        className="w-11 h-11 inline-flex items-center justify-center text-text-primary hover:bg-surface transition-colors"
      >
        <MaterialIcon name="remove" size={18} />
      </button>
      <span className="min-w-[28px] text-center font-mono text-[14px] font-semibold text-text-primary tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Increase ${label}`}
        className="w-11 h-11 inline-flex items-center justify-center text-text-primary hover:bg-surface transition-colors"
      >
        <MaterialIcon name="add" size={18} />
      </button>
    </div>
  );
}
