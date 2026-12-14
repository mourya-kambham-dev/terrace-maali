import { m } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import {
  ApiContainer,
  ApiPlant,
  BudgetTier,
  PlanResponseData,
  PlantId,
  StartMode,
  UnitCostOverrides,
} from '../types/garden';
import { CalmPlanSheet } from './CalmPlanSheet';
import { MaterialIcon } from './MaterialIcon';
import { MemberGateCard } from './MemberGateCard';
import { PlanResultSkeleton } from './PlanResultCards';
import { SetupChecklist } from './SetupChecklist';
import { WorkedExamplesSection } from './WorkedExamplesSection';

interface WorkbenchLivePanelProps {
  rightTab: 'plan' | 'checklist';
  onChangeRightTab: (tab: 'plan' | 'checklist') => void;
  isCalculating: boolean;
  selectedEntries: { plant_id: string; count: number; container_id?: string }[];
  planError: string | null;
  planResult: PlanResponseData | null;
  startMode: StartMode;
  budgetTier: BudgetTier;
  onChangeBudgetTier: (tier: BudgetTier) => void;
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
  budgetTier,
  onChangeBudgetTier,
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
  const { applyWorkedExample } = usePlanner();
  const navigate = useNavigate();

  return (
    <aside className="col-span-5 lg:sticky lg:top-24 flex flex-col gap-3 max-h-[calc(100vh-7rem)]">
      <div className="no-print shrink-0 flex items-center justify-between gap-3 bg-surface-elevated border border-border rounded-xl p-1.5">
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
            <MaterialIcon name="shopping_bag" size={16} className="relative z-10" />
            <span className="relative z-10">Shopping List</span>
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
            <MaterialIcon name="checklist" size={16} className="relative z-10" />
            <span className="relative z-10">Day 1–30</span>
            {!isAuthenticated && (
              <MaterialIcon name="lock" size={13} filled className="relative z-10 opacity-80" />
            )}
          </button>
        </div>

        {isCalculating && (
          <span className="px-2.5 py-1 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] whitespace-nowrap animate-pulse">
            Updating...
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {selectedEntries.length === 0 ? (
          <div className="flex flex-col gap-3">
            <div className="warm-card-tinted rounded-2xl p-6 flex flex-col items-center text-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center">
                <MaterialIcon name="eco" size={24} className="text-selected-border" />
              </div>
              <h2 className="font-title text-title-lg text-text-primary">
                Start by picking a bundle or plant
              </h2>
              <p className="font-body text-body-md text-text-muted max-w-xs">
                Tap one of the 1-tap starter bundles on the left, or load a worked terrace example below.
              </p>
            </div>
            <WorkedExamplesSection compact onLoadExample={applyWorkedExample} />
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
          <div className="flex flex-col gap-3">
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

            <CalmPlanSheet
              plan={planResult}
              startMode={startMode}
              budgetTier={budgetTier}
              onChangeBudgetTier={onChangeBudgetTier}
              selectedEntries={selectedEntries}
              plantsByContainer={plantsByContainer}
              catalog={catalog}
              containers={containers}
              potOverrides={potOverrides}
              onChangePotSize={onChangePotSize}
              unitCosts={unitCosts}
              onChangeUnitCosts={onChangeUnitCosts}
              onResetUnitCosts={onResetUnitCosts}
              onDownloadPdf={onDownloadPdf}
              onSendWhatsApp={onSendWhatsApp}
              onSavePlan={onSavePlan}
              isAuthenticated={isAuthenticated}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
