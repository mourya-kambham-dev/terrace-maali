import { ArrowLeft, BookOpen, CheckCircle, ListChecks, SlidersHorizontal, WarningCircle } from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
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
} from '../components/PlanResultCards';
import { SetupChecklist } from '../components/SetupChecklist';
import { useAuth } from '../context/AuthContext';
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
  onBack,
  onEdit,
  onRequireAuth,
  onOpenSavedPlans,
  autoSaveOnMount = false,
  onAutoSaveHandled,
}: PlanResultProps) {
  const { t } = useLang();
  const { isAuthenticated } = useAuth();
  const {
    planResult: plan,
    isCalculating: isLoading,
    planError: error,
    catalog,
    containers,
    selectedEntries,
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
  const estimatedSavings = plan
    ? Math.max(150, Math.round(plan.cost_breakdown.total_inr * 0.24))
    : 0;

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
    const url = buildWhatsAppShareUrl(plan, selectedEntries, cocopeatExpandedL, {
      ...t.result,
      potsLabel: t.saved.potsLabel,
    });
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
    <div className="step-enter print-container min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-3xl lg:max-w-4xl mx-auto">
      <div className="print-only pb-3 mb-3 border-b border-border">
        <h1 className="font-display text-headline-md text-text-primary">
          {t.result.printTitle}
        </h1>
      </div>

      <header className="no-print w-full bg-bg px-4 sm:px-6 pt-5 pb-3 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.result.backAriaLabel}
              className="w-11 h-11 -ml-2 rounded-full bg-transparent text-text-primary inline-flex items-center justify-center transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft size={22} weight="bold" aria-hidden="true" />
            </button>
            <h1 className="font-display text-headline-md text-text-primary">
              {t.result.heading}
            </h1>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="min-h-[44px] px-3 rounded-lg bg-transparent text-accent font-label text-label-md inline-flex items-center justify-center hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>{t.result.editButton}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-5 px-4 sm:px-6 py-5 w-full">
        <p className="font-body text-body-md text-text-muted tabular-nums">
          {plantCountText} · {potCountText} ·{' '}
          {startMode === 'scratch' ? t.result.summaryModeScratch : t.result.summaryModeExisting}
        </p>

        {error && (
          <div
            role="alert"
            className="no-print w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-error border border-border p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <WarningCircle
                size={20}
                weight="fill"
                className="text-status-error shrink-0"
                aria-hidden="true"
              />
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
            <div
              role="tablist"
              aria-label={t.result.heading}
              className="no-print grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-surface border border-border"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'plan'}
                onClick={() => setActiveTab('plan')}
                className={`min-h-[40px] px-3 rounded-lg font-label text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors ${
                  activeTab === 'plan'
                    ? 'bg-surface-elevated text-primary border border-border shadow-sm'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span>{t.workspace.drawerTabPlan}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'checklist'}
                onClick={() => setActiveTab('checklist')}
                className={`min-h-[40px] px-3 rounded-lg font-label text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors ${
                  activeTab === 'checklist'
                    ? 'bg-surface-elevated text-accent border border-border shadow-sm'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                <ListChecks size={15} aria-hidden="true" />
                <span>{t.workspace.drawerTabChecklist}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'basics'}
                onClick={() => setActiveTab('basics')}
                className={`min-h-[40px] px-3 rounded-lg font-label text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors ${
                  activeTab === 'basics'
                    ? 'bg-surface-elevated text-primary border border-border shadow-sm'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                <BookOpen size={15} aria-hidden="true" />
                <span>{t.workspace.drawerTabBasics}</span>
              </button>
            </div>

            {activeTab === 'basics' && <BasicsDeck embedded />}

            {activeTab === 'checklist' && (
              <SetupChecklist
                plan={plan}
                startMode={startMode}
                selectedPlantIds={selectedEntries.map((e) => e.plant_id)}
              />
            )}

            {activeTab === 'plan' && (
              <>
                <PlanBudgetCard plan={plan} estimatedSavings={estimatedSavings} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                  <SoilMixCard plan={plan} cocopeatExpandedL={cocopeatExpandedL} />
                  <GrowBagsCard
                    plan={plan}
                    startMode={startMode}
                    plantsByContainer={plantsByContainer}
                  />
                </div>

                <PotSizeCustomizerCard
                  entries={selectedEntries}
                  catalog={catalog}
                  containers={containers}
                  potOverrides={potOverrides}
                  onChangePotSize={onChangePotSize}
                />

                <MathBreakdownDrawer plan={plan} />
                <WetWeightCard plan={plan} />
                <BuyingSpecsCard plan={plan} />
                <PlanWarningsAndTips plan={plan} />
              </>
            )}
          </>
        )}

        <PlanShareActions
          hasPlan={Boolean(plan)}
          onDownloadPdf={handleDownloadPdf}
          onSendWhatsApp={handleSendWhatsApp}
        />

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="no-print w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-success border border-accent p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle
                size={20}
                weight="fill"
                className="text-accent-text shrink-0"
                aria-hidden="true"
              />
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

      <footer className="no-print sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-4 sm:px-6 py-4 md:rounded-t-xl">
        <button
          type="button"
          disabled={!plan}
          onClick={handleSavePlan}
          className="w-full min-h-[52px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span>{isAuthenticated ? t.result.savePlan : t.result.signInToSave}</span>
        </button>
      </footer>
    </div>
  );
}
