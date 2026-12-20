import { useEffect, useMemo, useState } from 'react';
import { CalmPlanSheet } from '../components/CalmPlanSheet';
import { MaterialIcon } from '../components/MaterialIcon';
import { MemberGateCard } from '../components/MemberGateCard';
import { PlanResultSkeleton } from '../components/PlanResultCards';
import { SetupChecklist } from '../components/SetupChecklist';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { BasicsDeck } from './BasicsDeck';
import {
  BudgetTier,
  PlantId,
  StartMode,
  SunlightBand,
} from '../types/garden';
import { buildWhatsAppShareUrl } from '../utils/planShare';

interface PlanResultProps {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  selectedPlants: Record<PlantId, number>;
  potOverrides: Record<PlantId, string>;
  onChangePotSize: (plantId: PlantId, containerId: string) => void;
  onBack: () => void;
  onEdit: () => void;
  onRequireAuth: () => void;
  onOpenSavedPlans: () => void;
  autoSaveOnMount?: boolean;
  onAutoSaveHandled?: () => void;
}

export function PlanResult({
  startMode,
  potOverrides,
  onChangePotSize,
  onEdit,
  onRequireAuth,
  onOpenSavedPlans,
  autoSaveOnMount = false,
  onAutoSaveHandled,
}: PlanResultProps) {
  const { t } = useLang();
  const { currency } = useCurrency();
  const { isAuthenticated } = useAuth();
  const {
    planResult: plan,
    isCalculating: isLoading,
    planError: error,
    catalog,
    containers,
    selectedEntries,
    budgetTier,
    setBudgetTier,
    unitCosts,
    setUnitCosts,
    resetUnitCosts,
    savePlanToStorage,
    recalculate,
  } = usePlanner();
  const [activeTab, setActiveTab] = useState<'plan' | 'checklist' | 'basics'>('plan');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const plantsByContainer = useMemo(() => {
    const map: Record<string, string[]> = {};
    const plantLookup = new Map(catalog.map((p) => [p.id, p]));
    for (const entry of selectedEntries) {
      const plant = plantLookup.get(entry.plant_id);
      if (!plant) continue;
      const cid = potOverrides[entry.plant_id] || plant.recommended_container_id;
      const label = `${plant.name.en} × ${entry.count}`;
      map[cid] = map[cid] ? [...map[cid], label] : [label];
    }
    return map;
  }, [catalog, potOverrides, selectedEntries]);

  const totalPots =
    plan?.total_pots ?? selectedEntries.reduce((acc, item) => acc + item.count, 0);
  const plantCountText =
    selectedEntries.length === 1
      ? t.result.summarySinglePlant
      : `${selectedEntries.length} ${t.result.summaryPluralPlants}`;
  const potCountText =
    totalPots === 1
      ? t.result.summaryTotalPotsSingle
      : `${totalPots} ${t.result.summaryTotalPotsPlural}`;

  const cocopeatExpandedL = plan ? Math.round(plan.soil_mix.cocopeat_kg * 12) : 0;

  useEffect(() => {
    if (autoSaveOnMount && isAuthenticated && plan) {
      savePlanToStorage(plan);
      setStatusMessage(t.result.statusPlanSaved);
      onAutoSaveHandled?.();
    }
  }, [autoSaveOnMount, isAuthenticated, onAutoSaveHandled, plan, savePlanToStorage, t.result.statusPlanSaved]);

  const handleDownloadPdf = () => {
    setStatusMessage(t.result.statusPdfReady);
    window.print();
  };

  const handleSendWhatsApp = () => {
    if (!plan) return;
    const url = buildWhatsAppShareUrl(
      plan,
      selectedEntries,
      cocopeatExpandedL,
      {
        ...t.result,
        potsLabel: t.saved.potsLabel,
      },
      currency
    );
    window.open(url, '_blank', 'noopener,noreferrer');
    setStatusMessage(t.result.statusWhatsAppOpened);
  };

  const handleSavePlan = () => {
    if (!plan) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    savePlanToStorage(plan);
    setStatusMessage(t.result.statusPlanSaved);
  };

  return (
    <div className="step-enter print-container min-h-[100dvh] w-full bg-bg flex flex-col justify-between">
      <div className="print-only pb-3 mb-3 border-b border-border">
        <h1 className="font-display text-headline-md text-text-primary">
          {t.result.printTitle}
        </h1>
      </div>

      <main className="flex-1 flex flex-col gap-4 px-4 sm:px-6 pt-4 pb-6 w-full max-w-3xl lg:max-w-4xl mx-auto">
        {/* Compact Mobile Header Row */}
        <div className="no-print flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[22px] font-extrabold tracking-tight text-text-primary leading-tight">
              {t.result.heading}
            </h1>
            <p className="font-body text-[12.5px] text-text-muted truncate">
              {plantCountText} · {potCountText}
            </p>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full bg-surface border border-border hover:border-primary font-label text-[12px] text-text-primary inline-flex items-center gap-1.5 transition-colors"
          >
            <MaterialIcon name="edit" size={14} className="text-primary" />
            <span>Edit plants</span>
          </button>
        </div>

        {selectedEntries.length === 0 && !isLoading && (
          <div className="warm-card rounded-2xl p-6 text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-text-muted">
              No plants selected yet. Pick a worked setup or choose your plants first.
            </p>
            <button
              type="button"
              onClick={onEdit}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-1.5"
            >
              <span>Pick plants &amp; setup</span>
              <MaterialIcon name="arrow_forward" size={16} />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="no-print w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-error border border-border p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <MaterialIcon name="error" size={20} filled className="text-status-error" />
              <span className="font-body text-body-md text-text-primary">
                {error} {t.result.errorHint}
              </span>
            </div>
            <button
              type="button"
              onClick={recalculate}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md"
            >
              {t.result.retryButton}
            </button>
          </div>
        )}

        {isLoading && <PlanResultSkeleton />}

        {!isLoading && plan && (
          <>
            {activeTab !== 'plan' && (
              <div className="no-print flex items-center justify-between gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('plan')}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-surface-elevated border border-border font-label text-[13px] text-text-primary inline-flex items-center gap-1.5 hover:border-primary transition-colors"
                >
                  <MaterialIcon name="arrow_back" size={16} weight={600} />
                  <span>Back to {t.workspace.drawerTabPlan}</span>
                </button>
                <span className="font-label text-[12px] text-text-muted">
                  {activeTab === 'checklist'
                    ? t.workspace.drawerTabChecklist
                    : t.workspace.drawerTabBasics}
                </span>
              </div>
            )}

            {activeTab === 'basics' &&
              (isAuthenticated ? (
                <BasicsDeck
                  embedded
                  initialTopic={startMode === 'scratch' ? 'containers' : 'soil'}
                />
              ) : (
                <MemberGateCard
                  featureName={t.workspace.drawerTabBasics}
                  onSignIn={onRequireAuth}
                  onBackToPlanner={() => setActiveTab('plan')}
                />
              ))}

            {activeTab === 'checklist' &&
              (isAuthenticated ? (
                <SetupChecklist
                  plan={plan}
                  startMode={startMode}
                  selectedPlantIds={selectedEntries.map((e) => e.plant_id)}
                />
              ) : (
                <MemberGateCard
                  featureName={t.workspace.drawerTabChecklist}
                  onSignIn={onRequireAuth}
                  onBackToPlanner={() => setActiveTab('plan')}
                />
              ))}

            {activeTab === 'plan' && (
              <CalmPlanSheet
                plan={plan}
                startMode={startMode}
                budgetTier={budgetTier}
                onChangeBudgetTier={setBudgetTier}
                selectedEntries={selectedEntries}
                plantsByContainer={plantsByContainer}
                catalog={catalog}
                containers={containers}
                potOverrides={potOverrides}
                onChangePotSize={onChangePotSize}
                unitCosts={unitCosts}
                onChangeUnitCosts={setUnitCosts}
                onResetUnitCosts={resetUnitCosts}
                onDownloadPdf={handleDownloadPdf}
                onSendWhatsApp={handleSendWhatsApp}
                onSavePlan={handleSavePlan}
                isAuthenticated={isAuthenticated}
                onOpenChecklist={() => setActiveTab('checklist')}
              />
            )}
          </>
        )}

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="confirm-pulse no-print w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-success border border-accent p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <MaterialIcon name="check_circle" size={20} filled className="text-accent-text" />
              <span className="font-body text-body-md text-text-primary">{statusMessage}</span>
            </div>
            {isAuthenticated && (
              <button
                type="button"
                onClick={onOpenSavedPlans}
                className="shrink-0 font-label text-label-md text-accent hover:underline"
              >
                {t.result.viewSavedPlans}
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
