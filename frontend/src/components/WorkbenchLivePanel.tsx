import { CheckCircle, ListChecks, Plant, Sparkle } from '@phosphor-icons/react';
import { m } from 'framer-motion';
import { useLang } from '../context/LangContext';
import { ApiContainer, ApiPlant, PlanResponseData, PlantId, StartMode } from '../types/garden';
import {
  BuyingSpecsCard,
  GrowBagsCard,
  MathBreakdownDrawer,
  PlanBudgetCard,
  PlanResultSkeleton,
  PlanShareActions,
  PlanWarningsAndTips,
  PotSizeCustomizerCard,
  SoilMixCard,
  WetWeightCard,
} from './PlanResultCards';
import { SetupChecklist } from './SetupChecklist';

interface WorkbenchLivePanelProps {
  rightTab: 'plan' | 'checklist';
  onChangeRightTab: (tab: 'plan' | 'checklist') => void;
  isCalculating: boolean;
  selectedEntries: { plant_id: string; count: number; container_id?: string }[];
  planError: string | null;
  planResult: PlanResponseData | null;
  startMode: StartMode;
  plantsByContainer: Record<string, string[]>;
  catalog: ApiPlant[];
  containers: ApiContainer[];
  potOverrides: Record<PlantId, string>;
  onChangePotSize: (plantId: PlantId, containerId: string) => void;
  onRecalculate: () => void;
  statusMessage: string | null;
  isAuthenticated: boolean;
  onDownloadPdf: () => void;
  onSendWhatsApp: () => void;
  onSavePlan: () => void;
  onOpenSavedPlans: () => void;
}

export function WorkbenchLivePanel({
  rightTab,
  onChangeRightTab,
  isCalculating,
  selectedEntries,
  planError,
  planResult,
  startMode,
  plantsByContainer,
  catalog,
  containers,
  potOverrides,
  onChangePotSize,
  onRecalculate,
  statusMessage,
  isAuthenticated,
  onDownloadPdf,
  onSendWhatsApp,
  onSavePlan,
  onOpenSavedPlans,
}: WorkbenchLivePanelProps) {
  const { t } = useLang();
  const cocopeatExpandedL = planResult ? Math.round(planResult.soil_mix.cocopeat_kg * 12) : 0;
  const estimatedSavings = planResult
    ? Math.max(150, Math.round(planResult.cost_breakdown.total_inr * 0.24))
    : 0;

  return (
    <aside className="col-span-5 lg:sticky lg:top-24 flex flex-col gap-4 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
      <div className="no-print flex items-center justify-between gap-3 bg-surface-elevated border border-border rounded-xl p-2">
        <div className="grid grid-cols-2 gap-1 flex-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'plan'}
            onClick={() => onChangeRightTab('plan')}
            className={`relative py-2 px-3 rounded-lg font-label text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors ${
              rightTab === 'plan' ? 'text-on-primary' : 'text-text-primary hover:bg-surface'
            }`}
          >
            {rightTab === 'plan' && (
              <m.span
                layoutId="workbenchRightTabPill"
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-primary"
                aria-hidden="true"
              />
            )}
            <Sparkle size={15} weight="duotone" className="relative z-10" aria-hidden="true" />
            <span className="relative z-10">{t.workspace.tabLivePlan}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'checklist'}
            onClick={() => onChangeRightTab('checklist')}
            className={`relative py-2 px-3 rounded-lg font-label text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors ${
              rightTab === 'checklist' ? 'text-on-primary' : 'text-text-primary hover:bg-surface'
            }`}
          >
            {rightTab === 'checklist' && (
              <m.span
                layoutId="workbenchRightTabPill"
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-primary"
                aria-hidden="true"
              />
            )}
            <ListChecks size={15} weight="duotone" className="relative z-10" aria-hidden="true" />
            <span className="relative z-10">{t.workspace.tabChecklist}</span>
          </button>
        </div>

        {isCalculating && (
          <span className="px-2.5 py-1 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11px] whitespace-nowrap">
            {t.workspace.calculatingLabel}
          </span>
        )}
      </div>

      {selectedEntries.length === 0 ? (
        <div className="warm-card-tinted rounded-2xl p-8 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center">
            <Plant size={26} weight="duotone" className="text-selected-border" aria-hidden="true" />
          </div>
          <h2 className="font-title text-title-lg text-text-primary">{t.workspace.emptyPlanTitle}</h2>
          <p className="font-body text-body-md text-text-muted max-w-xs">{t.workspace.emptyPlanBody}</p>
        </div>
      ) : planError ? (
        <div
          role="alert"
          className="warm-card rounded-xl border-l-4 border-l-status-error p-4 flex items-center justify-between gap-3"
        >
          <span className="font-body text-body-md text-text-primary">{planError}</span>
          <button
            type="button"
            onClick={onRecalculate}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-white font-label text-[13px]"
          >
            {t.result.retryButton}
          </button>
        </div>
      ) : !planResult ? (
        <PlanResultSkeleton />
      ) : rightTab === 'checklist' ? (
        <SetupChecklist
          plan={planResult}
          startMode={startMode}
          selectedPlantIds={selectedEntries.map((e) => e.plant_id)}
        />
      ) : (
        <div className="flex flex-col gap-4 pb-6">
          {statusMessage && (
            <div
              role="status"
              className="no-print warm-card rounded-xl border-l-4 border-l-status-success px-4 py-2.5 flex items-center justify-between gap-2 text-[13px] font-label text-text-primary"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={16} weight="fill" className="text-accent-text" aria-hidden="true" />
                <span>{statusMessage}</span>
              </span>
              {statusMessage === t.result.statusPlanSaved && (
                <button
                  type="button"
                  onClick={onOpenSavedPlans}
                  className="underline font-label text-secondary"
                >
                  {t.result.viewSavedPlans}
                </button>
              )}
            </div>
          )}

          <PlanBudgetCard plan={planResult} estimatedSavings={estimatedSavings} />
          <SoilMixCard plan={planResult} cocopeatExpandedL={cocopeatExpandedL} />
          <MathBreakdownDrawer plan={planResult} />
          <WetWeightCard plan={planResult} />
          <PlanWarningsAndTips plan={planResult} />
          <GrowBagsCard
            plan={planResult}
            startMode={startMode}
            plantsByContainer={plantsByContainer}
          />
          {catalog.length > 0 && containers.length > 0 && (
            <PotSizeCustomizerCard
              entries={selectedEntries}
              catalog={catalog}
              containers={containers}
              potOverrides={potOverrides}
              onChangePotSize={onChangePotSize}
            />
          )}
          <BuyingSpecsCard plan={planResult} />
          <PlanShareActions
            hasPlan={Boolean(planResult)}
            onDownloadPdf={onDownloadPdf}
            onSendWhatsApp={onSendWhatsApp}
          />
          <button
            type="button"
            onClick={onSavePlan}
            className="no-print w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-accent text-on-accent font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors hover:bg-accent-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>{isAuthenticated ? t.result.savePlan : t.result.signInToSave}</span>
          </button>
        </div>
      )}
    </aside>
  );
}
