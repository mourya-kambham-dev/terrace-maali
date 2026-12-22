import { MaterialIcon } from '../components/MaterialIcon';
import { MagneticButton } from '../components/motion';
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

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        {selectedEntries.length === 0 ? (
          <div className="border-y border-line py-14 px-4 flex flex-col items-center text-center gap-4">
            <MaterialIcon name="eco" size={30} className="text-primary" />
            <h2 className="font-display text-[24px] font-bold text-text-primary">
              {t.checklist.emptyTitle}
            </h2>
            <p className="font-body text-body-md text-text-muted max-w-md">
              {t.checklist.emptyBody}
            </p>
            <MagneticButton
              onClick={onOpenPlanner}
              className="mt-2 min-h-[48px] px-6 py-2.5 rounded-full bg-btn-primary-bg text-btn-primary-text font-label text-label-md hover:bg-btn-primary-hover transition-colors inline-flex items-center gap-2"
            >
              <span>{t.checklist.openPlannerCta}</span>
              <MaterialIcon name="arrow_forward" size={16} />
            </MagneticButton>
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
