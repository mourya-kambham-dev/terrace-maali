import { MaterialIcon } from '../components/MaterialIcon';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { PlanResultSkeleton } from '../components/PlanResultCards';
import { SetupChecklist } from '../components/SetupChecklist';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';

export function ChecklistPage({ onOpenPlanner }: { onOpenPlanner: () => void }) {
  const { t } = useLang();
  const { planResult, startMode, selectedEntries, isCalculating } = usePlanner();

  return (
    <div className="step-enter w-full bg-bg min-h-[100dvh] flex flex-col">
      <PageHeroHeader
        compact
        title={t.checklist.heading}
        subtitle={t.checklist.subheading}
        imageUrl={PAGE_HERO_IMAGES.checklist}
        imageAlt="Clay pots arranged on a terrace ledge"
      />

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {selectedEntries.length === 0 ? (
          <div className="warm-card-tinted rounded-2xl p-8 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center">
              <MaterialIcon name="eco" size={26} className="text-selected-border" />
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
    </div>
  );
}
