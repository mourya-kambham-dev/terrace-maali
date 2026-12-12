import { ArrowLeft, PottedPlant, Trash } from '@phosphor-icons/react';
import { useState } from 'react';
import { useLang } from '../context/LangContext';
import { SavedPlanRecord } from '../types/garden';

const SAVED_PLANS_KEY = 'terraceMaali_saved_plans_v1';

interface SavedPlansPageProps {
  onBack: () => void;
  onStartNew: () => void;
  onOpenPlan: (record: SavedPlanRecord) => void;
  onPlansChanged?: () => void;
}

function loadSavedPlans(): SavedPlanRecord[] {
  try {
    const raw = localStorage.getItem(SAVED_PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedPlanRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function SavedPlansPage({
  onBack,
  onStartNew,
  onOpenPlan,
  onPlansChanged,
}: SavedPlansPageProps) {
  const { t } = useLang();
  const [plans, setPlans] = useState<SavedPlanRecord[]>(() => loadSavedPlans());

  const handleDelete = (id: string, index: number) => {
    const next = plans.filter((item, idx) => (item.id ? item.id !== id : idx !== index));
    setPlans(next);
    try {
      localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(next));
      onPlansChanged?.();
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col max-w-3xl mx-auto">
      <header className="w-full bg-bg px-4 sm:px-6 pt-5 pb-3 border-b border-border flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.saved.backAriaLabel}
          className="w-11 h-11 -ml-2 rounded-full bg-transparent text-text-primary inline-flex items-center justify-center transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft size={22} weight="bold" aria-hidden="true" />
        </button>
        <h1 className="font-display text-headline-md text-text-primary">
          {t.saved.heading}
        </h1>
      </header>

      <main className="flex-1 px-4 sm:px-6 py-6 flex flex-col gap-4">
        {plans.length === 0 ? (
          <div className="warm-card rounded-xl p-8 flex flex-col items-center text-center gap-4 my-auto">
            <div className="w-12 h-12 rounded-xl bg-surface-elevated border border-border flex items-center justify-center">
              <PottedPlant size={26} weight="duotone" className="text-selected-border" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1.5 max-w-sm">
              <h2 className="font-title text-title-lg text-text-primary">
                {t.saved.emptyTitle}
              </h2>
              <p className="font-body text-body-md text-text-muted">
                {t.saved.emptyBody}
              </p>
            </div>
            <button
              type="button"
              onClick={onStartNew}
              className="min-h-[48px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg transition-colors hover:bg-accent-hover"
            >
              {t.saved.startNewButton}
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {plans.map((item, idx) => {
              const key = item.id || item.savedAt;
              const dateLabel = new Date(item.savedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });
              const plantList = Object.entries(item.selectedPlants)
                .filter(([, count]) => count > 0)
                .map(([id, count]) => `${id.replace(/_/g, ' ')} × ${count}`)
                .join(', ');

              return (
                <li key={key} className="warm-card rounded-xl p-4 sm:p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-title-lg text-text-primary tabular-nums">
                          ₹{item.plan.cost_breakdown.total_inr.toLocaleString('en-IN')}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] capitalize">
                          {item.budgetTier}
                        </span>
                        <span className="font-body text-[13px] text-text-muted tabular-nums">
                          {dateLabel}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-text-primary truncate">
                        {plantList}
                      </p>
                      <p className="font-mono text-[13px] text-text-muted tabular-nums">
                        {item.plan.total_pots} {t.saved.potsLabel} ·{' '}
                        {item.plan.soil_mix.total_volume_liters} L · ~
                        {item.plan.wet_weight_kg} kg {t.saved.wetWeightLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, idx)}
                      aria-label={t.saved.deleteAriaLabel}
                      className="w-9 h-9 rounded-lg border border-border bg-surface-elevated text-text-muted hover:text-status-error inline-flex items-center justify-center shrink-0"
                    >
                      <Trash size={17} aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenPlan(item)}
                    className="w-full min-h-[42px] px-4 rounded-lg bg-surface-elevated border border-accent text-accent font-label text-label-md hover:bg-surface transition-colors"
                  >
                    {t.saved.openPlanButton}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
