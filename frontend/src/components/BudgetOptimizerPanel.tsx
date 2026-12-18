import { useEffect, useState } from 'react';
import { optimizeGardenPlan } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import { usePlanner } from '../context/PlannerContext';
import { OptimizeGoal, OptimizePlanResponse } from '../types/garden';
import { formatCurrencyWhole } from '../utils/currency';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';

interface BudgetOptimizerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onApplied?: () => void;
}

const GOALS: { id: OptimizeGoal; label: string }[] = [
  { id: 'quick_harvest', label: 'Fast Harvest' },
  { id: 'max_variety', label: 'Max Variety' },
  { id: 'low_effort', label: 'Low Effort' },
];

export function BudgetOptimizerPanel({
  isOpen,
  onClose,
  onApplied,
}: BudgetOptimizerPanelProps) {
  const { currency } = useCurrency();
  const { sunlightBand, season, city, applyOptimizedPicks } = usePlanner();

  const [budgetInr, setBudgetInr] = useState(1800);
  const [areaSqft, setAreaSqft] = useState(24);
  const [weeklyMinutes, setWeeklyMinutes] = useState(30);
  const [goal, setGoal] = useState<OptimizeGoal>('quick_harvest');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OptimizePlanResponse | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    const timer = window.setTimeout(() => {
      optimizeGardenPlan({
        budget_inr: budgetInr,
        area_sqft: areaSqft,
        weekly_minutes: weeklyMinutes,
        sunlight_hours_band: sunlightBand,
        season,
        city,
        goal,
      })
        .then((res) => {
          if (!cancelled) setResult(res);
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : 'Failed to optimize plan');
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, budgetInr, areaSqft, weeklyMinutes, sunlightBand, season, city, goal]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (!result || result.picks.length === 0) return;
    applyOptimizedPicks(result.picks);
    onApplied?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Smart Budget and Space Helper"
    >
      <div className="warm-card-tinted w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl border-t-[3px] border-t-primary shadow-2xl p-5 sm:p-6 flex flex-col gap-4">
        <header className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-raised border border-border text-accent-text font-label text-[11px] uppercase tracking-wide mb-1.5">
              <MaterialIcon name="auto_awesome" size={14} />
              <span>Smart Maali Helper</span>
            </span>
            <h2 className="font-headline text-title-lg text-text-primary">
              Instant Mix for Your Budget &amp; Space
            </h2>
            <p className="font-body text-[13px] text-text-muted">
              Slide to adjust — your {season} ({sunlightBand} sun) crop mix updates live below.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close optimizer"
            className="w-9 h-9 rounded-full bg-raised border border-border text-text-primary inline-flex items-center justify-center shrink-0 hover:border-selected-border"
          >
            <MaterialIcon name="close" size={18} />
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="warm-card rounded-2xl p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="opt-budget" className="font-label text-[12px] text-text-primary">
                Budget
              </label>
              <span className="font-display text-[17px] text-primary tabular-nums">
                {formatCurrencyWhole(budgetInr, currency)}
              </span>
            </div>
            <input
              id="opt-budget"
              type="range"
              min={400}
              max={6000}
              step={100}
              value={budgetInr}
              onChange={(e) => setBudgetInr(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="warm-card rounded-2xl p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="opt-area" className="font-label text-[12px] text-text-primary">
                Space
              </label>
              <span className="font-display text-[17px] text-secondary tabular-nums">
                {areaSqft} sq.ft.
              </span>
            </div>
            <input
              id="opt-area"
              type="range"
              min={6}
              max={120}
              step={2}
              value={areaSqft}
              onChange={(e) => setAreaSqft(Number(e.target.value))}
              className="w-full accent-secondary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-raised border border-border">
            {[15, 30, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setWeeklyMinutes(mins)}
                className={`px-2.5 py-1 rounded-lg font-label text-[11.5px] transition-colors ${
                  weeklyMinutes === mins
                    ? 'bg-primary text-on-primary'
                    : 'text-text-primary hover:bg-surface'
                }`}
              >
                {mins}m/wk
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-raised border border-border">
            {GOALS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGoal(g.id)}
                className={`px-2.5 py-1 rounded-lg font-label text-[11.5px] transition-colors ${
                  goal === g.id
                    ? 'bg-secondary text-on-secondary'
                    : 'text-text-primary hover:bg-surface'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-xl bg-status-error/10 border border-status-error/30 px-3 py-2 text-[13px] text-status-error">
            {error}
          </p>
        )}

        <div className="warm-card rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-body text-[13px] text-text-primary">
              {loading && !result ? 'Finding best crops...' : result?.summary}
            </p>
            {result && (
              <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary font-label text-[11.5px] font-semibold">
                Harvest ~{result.first_harvest_days}d
              </span>
            )}
          </div>

          {result && result.picks.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {result.picks.map((pick) => (
                <div
                  key={pick.plant_id}
                  className="rounded-xl bg-surface border border-border p-2.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlantVisualThumb
                      plantId={pick.plant_id}
                      plantName={pick.plant_name}
                      className="w-9 h-9 shrink-0"
                      roundedClass="rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="font-label text-[13px] text-text-primary truncate">
                        {pick.count}× {pick.plant_name}
                      </p>
                      <p className="font-body text-[11px] text-text-muted truncate">
                        {pick.container_id} bag · {pick.days_to_harvest}
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-[12.5px] text-primary tabular-nums shrink-0">
                    {formatCurrencyWhole(pick.estimated_cost_inr, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {result && result.picks.length > 0 && (
            <button
              type="button"
              onClick={handleApply}
              className="min-h-[44px] w-full rounded-xl bg-primary text-on-primary font-label text-[13.5px] hover:bg-primary-hover transition-colors inline-flex items-center justify-center gap-1.5 shadow-sm"
            >
              <MaterialIcon name="check" size={17} />
              <span>Use This Mix ({formatCurrencyWhole(result.estimated_total_inr, currency)})</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
