import { useLang } from '../context/LangContext';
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
import { PlanResultSkeleton } from './PlanResultCards';

interface WorkbenchLivePanelProps {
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
  onOpenGrid?: () => void;
  onOpenChecklist?: () => void;
  onOpenPicker?: () => void;
}

export function WorkbenchLivePanel({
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
  onOpenGrid,
  onOpenChecklist,
  onOpenPicker,
}: WorkbenchLivePanelProps) {
  const { t } = useLang();

  if (selectedEntries.length === 0) {
    return null;
  }

  if (planError) {
    return (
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
    );
  }

  if (!planResult) {
    return <PlanResultSkeleton />;
  }

  return (
    <div className="flex flex-col gap-3">
      {(isCalculating || statusMessage) && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2">
          {statusMessage ? (
            <div
              role="status"
              className="warm-card rounded-xl border-l-4 border-l-status-success px-4 py-2 flex items-center gap-3 text-[13px] font-label text-text-primary"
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
          ) : (
            <span />
          )}
          {isCalculating && (
            <span className="px-2.5 py-1 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] whitespace-nowrap animate-pulse">
              Updating...
            </span>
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
        onOpenGrid={onOpenGrid}
        onOpenChecklist={onOpenChecklist}
        onOpenPicker={onOpenPicker}
      />
    </div>
  );
}
