import { ListChecks, Plant } from '@phosphor-icons/react';
import { SetupChecklist } from '../components/SetupChecklist';
import { PlanResultSkeleton } from '../components/PlanResultCards';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';

export function ChecklistPage({ onOpenPlanner }: { onOpenPlanner: () => void }) {
  const { t } = useLang();
  const { planResult, startMode, selectedEntries, isCalculating } = usePlanner();

  return (
    <div className="step-enter max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <div className="inline-flex items-center gap-2 text-primary font-label text-[13px]">
          <ListChecks size={17} weight="duotone" aria-hidden="true" />
          <span>{t.nav.checklist}</span>
        </div>
        <h1 className="font-display text-headline-md md:text-headline-lg text-text-primary">
          {t.checklist.heading}
        </h1>
        <p className="font-body text-body-md text-text-muted">{t.checklist.subheading}</p>
      </header>

      {selectedEntries.length === 0 ? (
        <div className="warm-card-tinted rounded-2xl p-8 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center">
            <Plant size={26} weight="duotone" className="text-selected-border" aria-hidden="true" />
          </div>
          <h2 className="font-title text-title-lg text-text-primary">
            {t.checklist.emptyTitle}
          </h2>
          <p className="font-body text-body-md text-text-muted max-w-md">
            {t.checklist.emptyBody}
          </p>
          <button
            type="button"
            onClick={onOpenPlanner}
            className="mt-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover transition-colors"
          >
            {t.checklist.openPlannerCta}
          </button>
        </div>
      ) : !planResult || isCalculating ? (
        <PlanResultSkeleton />
      ) : (
        <SetupChecklist
          plan={planResult}
          startMode={startMode}
          selectedPlantIds={selectedEntries.map((e) => e.plant_id)}
        />
      )}
    </div>
  );
}
