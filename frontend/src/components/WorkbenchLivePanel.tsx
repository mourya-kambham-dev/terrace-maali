import { m } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import {
  ApiContainer,
  ApiPlant,
  PlanResponseData,
  PlantId,
  StartMode,
  UnitCostOverrides,
} from '../types/garden';
import { CareTroubleshooter } from './CareTroubleshooter';
import { MaterialIcon } from './MaterialIcon';
import { MemberGateCard } from './MemberGateCard';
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
  rightTab: 'plan' | 'checklist' | 'care';
  onChangeRightTab: (tab: 'plan' | 'checklist' | 'care') => void;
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
  unitCosts?: UnitCostOverrides;
  onChangeUnitCosts?: (costs: UnitCostOverrides) => void;
  onResetUnitCosts?: () => void;
  onRecalculate: () => void;
  statusMessage: string | null;
  isAuthenticated: boolean;
  onDownloadPdf: () => void;
  onSendWhatsApp: () => void;
  onSavePlan: () => void;
  onOpenSavedPlans: () => void;
  onRequireAuth?: () => void;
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
  unitCosts,
  onChangeUnitCosts,
  onResetUnitCosts,
  onRecalculate,
  statusMessage,
  isAuthenticated,
  onDownloadPdf,
  onSendWhatsApp,
  onSavePlan,
  onOpenSavedPlans,
  onRequireAuth,
}: WorkbenchLivePanelProps) {
  const { t } = useLang();
  const navigate = useNavigate();
  const cocopeatExpandedL = planResult ? Math.round(planResult.soil_mix.cocopeat_kg * 12) : 0;
  const estimatedSavings = planResult
    ? Math.max(150, Math.round(planResult.cost_breakdown.total_inr * 0.24))
    : 0;

  const totalPots = selectedEntries.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <aside className="col-span-5 lg:sticky lg:top-24 flex flex-col gap-3 max-h-[calc(100vh-7rem)]">
      <div className="no-print shrink-0 flex items-center justify-between gap-3 bg-surface-elevated border border-border rounded-xl p-2">
        <div className="grid grid-cols-3 gap-1 flex-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'plan'}
            onClick={() => onChangeRightTab('plan')}
            className={`relative py-2 px-2 rounded-lg font-label text-[12px] inline-flex items-center justify-center gap-1 transition-colors ${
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
            <MaterialIcon name="eco" size={15} className="relative z-10" />
            <span className="relative z-10 truncate">{t.workspace.tabLivePlan}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'checklist'}
            onClick={() => onChangeRightTab('checklist')}
            className={`relative py-2 px-2 rounded-lg font-label text-[12px] inline-flex items-center justify-center gap-1 transition-colors ${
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
            <MaterialIcon name="checklist" size={15} className="relative z-10" />
            <span className="relative z-10 truncate">Day 1–30</span>
            {!isAuthenticated && (
              <MaterialIcon name="lock" size={12} filled className="relative z-10 opacity-80" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'care'}
            onClick={() => onChangeRightTab('care')}
            className={`relative py-2 px-2 rounded-lg font-label text-[12px] inline-flex items-center justify-center gap-1 transition-colors ${
              rightTab === 'care' ? 'text-on-primary' : 'text-text-primary hover:bg-surface'
            }`}
          >
            {rightTab === 'care' && (
              <m.span
                layoutId="workbenchRightTabPill"
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-primary"
                aria-hidden="true"
              />
            )}
            <MaterialIcon name="healing" size={15} className="relative z-10" />
            <span className="relative z-10 truncate">{t.workspace.tabCare}</span>
          </button>
        </div>

        {isCalculating && (
          <span className="px-2.5 py-1 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] whitespace-nowrap animate-pulse">
            {t.workspace.calculatingLabel}
          </span>
        )}
      </div>

      {/* Pinned Live 40-30-30 & Budget HUD */}
      {planResult && selectedEntries.length > 0 && (
        <div
          aria-live="polite"
          className={`no-print shrink-0 warm-card-tinted rounded-xl px-3.5 py-2.5 flex flex-col gap-2 transition-opacity ${
            isCalculating ? 'opacity-75' : 'opacity-100'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-title-lg font-bold text-text-primary tabular-nums">
                ₹{planResult.cost_breakdown.total_inr.toLocaleString('en-IN')}
              </span>
              <span className="font-label text-[12px] text-text-muted tabular-nums">
                · {totalPots} {totalPots === 1 ? t.picker.potLabel : t.picker.potsLabel} ·{' '}
                {Math.round(planResult.soil_mix.total_volume_liters)}L
              </span>
            </div>
            <span className="font-label text-[12px] font-semibold text-accent-text tabular-nums">
              40-30-30 Mix
            </span>
          </div>

          <div
            className="w-full h-2 rounded-full overflow-hidden flex gap-0.5 bg-bg"
            aria-hidden="true"
          >
            <div className="h-full bg-primary" style={{ width: '40%' }} />
            <div className="h-full bg-secondary" style={{ width: '30%' }} />
            <div className="h-full bg-tertiary" style={{ width: '30%' }} />
          </div>

          <div className="grid grid-cols-3 gap-1.5 font-mono text-[12px] text-text-primary tabular-nums">
            <span>Soil {planResult.soil_mix.garden_soil_kg} kg</span>
            <span className="text-center">Compost {planResult.soil_mix.vermicompost_kg} kg</span>
            <span className="text-right">Coco {planResult.soil_mix.cocopeat_kg} kg</span>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pr-1">

      {rightTab === 'care' ? (
        <CareTroubleshooter embedded />
      ) : selectedEntries.length === 0 ? (
        <div className="warm-card-tinted rounded-2xl p-8 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center">
            <MaterialIcon name="eco" size={26} className="text-selected-border" />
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
        isAuthenticated ? (
          <SetupChecklist
            plan={planResult}
            startMode={startMode}
            selectedPlantIds={selectedEntries.map((e) => e.plant_id)}
          />
        ) : (
          <MemberGateCard
            featureName={t.workspace.tabChecklist}
            onSignIn={() => (onRequireAuth ? onRequireAuth() : navigate('/login'))}
            onBackToPlanner={() => onChangeRightTab('plan')}
          />
        )
      ) : (
        <div className="flex flex-col gap-4 pb-6">
          {statusMessage && (
            <div
              role="status"
              className="no-print warm-card rounded-xl border-l-4 border-l-status-success px-4 py-2.5 flex items-center justify-between gap-2 text-[13px] font-label text-text-primary"
            >
              <span className="inline-flex items-center gap-1.5">
                <MaterialIcon name="check_circle" size={16} filled className="text-accent-text" />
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
          <MathBreakdownDrawer
            plan={planResult}
            unitCosts={unitCosts}
            onChangeUnitCosts={onChangeUnitCosts}
            onResetUnitCosts={onResetUnitCosts}
          />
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
          <div className="no-print grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChangeRightTab('checklist')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-raised border border-border font-label text-[13px] text-text-primary inline-flex items-center justify-center gap-1.5 hover:border-primary transition-colors"
            >
              <MaterialIcon name="checklist" size={17} className="text-accent-text" />
              <span>{t.workspace.tabChecklist}</span>
              {!isAuthenticated && (
                <MaterialIcon name="lock" size={13} filled className="text-primary" />
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/basics')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-raised border border-border font-label text-[13px] text-text-primary inline-flex items-center justify-center gap-1.5 hover:border-primary transition-colors"
            >
              <MaterialIcon name="menu_book" size={17} className="text-selected-border" />
              <span>{t.nav.basics}</span>
              {!isAuthenticated && (
                <MaterialIcon name="lock" size={13} filled className="text-primary" />
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={onSavePlan}
            className="no-print w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-accent text-on-accent font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors hover:bg-accent-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>{isAuthenticated ? t.result.savePlan : t.result.signInToSave}</span>
          </button>
        </div>
      )}
      </div>
    </aside>
  );
}
