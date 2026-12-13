import { m } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MaterialIcon } from '../components/MaterialIcon';
import { MemberGateCard } from '../components/MemberGateCard';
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
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    planResult: plan,
    isCalculating: isLoading,
    planError: error,
    catalog,
    containers,
    selectedEntries,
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
              <MaterialIcon name="arrow_back" size={22} weight={600} />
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

      <main className="flex-1 flex flex-col gap-4 px-4 sm:px-6 py-4 w-full">
        <p className="font-body text-body-md text-text-muted tabular-nums">
          {plantCountText} · {potCountText} ·{' '}
          {startMode === 'scratch' ? t.result.summaryModeScratch : t.result.summaryModeExisting}
        </p>

        {!isLoading && plan && (
          <m.section
            initial={{ clipPath: 'inset(0 100% 0 0 round 12px)', opacity: 0.7 }}
            animate={{ clipPath: 'inset(0 0% 0 0 round 12px)', opacity: 1 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            aria-label={t.result.heading}
            className="grid grid-cols-3 gap-2.5"
          >
            <div className="warm-card-tinted rounded-xl p-3 flex flex-col gap-0.5">
              <span className="font-label text-[12px] text-text-muted">
                {t.workspace.kpiBudget}
              </span>
              <span className="font-mono text-title-lg font-bold text-text-primary tabular-nums">
                ₹{plan.cost_breakdown.total_inr.toLocaleString('en-IN')}
              </span>
              <span className="font-label text-[11px] text-accent-text capitalize">
                {plan.budget_tier}
              </span>
            </div>

            <div className="warm-card rounded-xl p-3 flex flex-col gap-0.5">
              <span className="font-label text-[12px] text-text-muted">
                40-30-30 Mix
              </span>
              <span className="font-mono text-title-lg font-bold text-text-primary tabular-nums">
                {plan.soil_mix.total_volume_liters} L
              </span>
              <span className="font-label text-[11px] text-text-muted tabular-nums">
                {plan.soil_mix.garden_soil_kg}+{plan.soil_mix.cocopeat_kg}+{plan.soil_mix.vermicompost_kg} kg
              </span>
            </div>

            <div className="warm-card rounded-xl p-3 flex flex-col gap-0.5">
              <span className="font-label text-[12px] text-text-muted">
                {t.workspace.kpiWeight}
              </span>
              <span className="font-mono text-title-lg font-bold text-accent-text tabular-nums">
                ~{plan.wet_weight_kg} {t.result.unitKg}
              </span>
              <span className="font-label text-[11px] text-status-success">
                Slab Safe
              </span>
            </div>
          </m.section>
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
              <>
                <PlanBudgetCard plan={plan} estimatedSavings={estimatedSavings} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                  <SoilMixCard plan={plan} cocopeatExpandedL={cocopeatExpandedL} />
                  <WetWeightCard plan={plan} />
                </div>

                <GrowBagsCard
                  plan={plan}
                  startMode={startMode}
                  plantsByContainer={plantsByContainer}
                />

                <BuyingSpecsCard plan={plan} />

                <PotSizeCustomizerCard
                  entries={selectedEntries}
                  catalog={catalog}
                  containers={containers}
                  potOverrides={potOverrides}
                  onChangePotSize={onChangePotSize}
                />

                <MathBreakdownDrawer
                  plan={plan}
                  unitCosts={unitCosts}
                  onChangeUnitCosts={setUnitCosts}
                  onResetUnitCosts={resetUnitCosts}
                />
                <PlanWarningsAndTips plan={plan} />

                {/* Post-Plan Next Steps Action Hub */}
                <section
                  aria-label="Next steps"
                  className="no-print warm-card-tinted rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
                >
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-title text-title-lg text-text-primary">
                      Ready to set up your terrace?
                    </h2>
                    <p className="font-body text-[13px] text-text-muted">
                      Follow your Day 1–30 checklist, review basics, or troubleshoot existing plants.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('checklist')}
                      className="text-left rounded-xl bg-surface-elevated border border-border p-3.5 flex items-center justify-between gap-3 hover:border-primary transition-colors group"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-raised border border-border flex items-center justify-center shrink-0">
                          <MaterialIcon name="checklist" size={19} className="text-accent-text" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-label text-label-md text-text-primary">
                              {t.workspace.drawerTabChecklist}
                            </span>
                            {!isAuthenticated && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11px]">
                                <MaterialIcon name="lock" size={11} filled />
                                <span>Unlock</span>
                              </span>
                            )}
                          </div>
                          <div className="font-body text-[12px] text-text-muted">
                            Daily tasks tailored to your {totalPots} {t.saved.potsLabel}
                          </div>
                        </div>
                      </div>
                      <MaterialIcon name="arrow_forward" size={17} weight={600} className="text-primary" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('basics')}
                      className="text-left rounded-xl bg-surface-elevated border border-border p-3.5 flex items-center justify-between gap-3 hover:border-primary transition-colors group"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-raised border border-border flex items-center justify-center shrink-0">
                          <MaterialIcon name="menu_book" size={19} className="text-selected-border" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-label text-label-md text-text-primary">
                              {t.workspace.drawerTabBasics}
                            </span>
                            {!isAuthenticated && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11px]">
                                <MaterialIcon name="lock" size={11} filled />
                                <span>Unlock</span>
                              </span>
                            )}
                          </div>
                          <div className="font-body text-[12px] text-text-muted">
                            {startMode === 'scratch'
                              ? 'Pre-filtered: Grow Bags & Containers'
                              : 'Pre-filtered: 40-30-30 Soil Mix'}
                          </div>
                        </div>
                      </div>
                      <MaterialIcon name="arrow_forward" size={17} weight={600} className="text-primary" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/care')}
                      className="text-left rounded-xl bg-surface-elevated border border-border p-3.5 flex items-center justify-between gap-3 hover:border-primary transition-colors group"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-raised border border-border flex items-center justify-center shrink-0">
                          <MaterialIcon name="healing" size={19} className="text-primary" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-label text-label-md text-text-primary">
                            {t.workspace.tabCare}
                          </div>
                          <div className="font-body text-[12px] text-text-muted">
                            5-sec check &amp; stage care
                          </div>
                        </div>
                      </div>
                      <MaterialIcon name="arrow_forward" size={17} weight={600} className="text-primary" />
                    </button>
                  </div>
                </section>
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
