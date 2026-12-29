import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { InlinePlantPickerDrawer } from '../components/InlinePlantPickerDrawer';
import { MaterialIcon } from '../components/MaterialIcon';
import { useToast } from '../components/motion';
import { TerraceGridPlanner } from '../components/TerraceGridPlanner';
import { TerraceStarterBar } from '../components/TerraceStarterBar';
import { Button, SegmentedControl } from '../components/ui';
import { WorkbenchLivePanel } from '../components/WorkbenchLivePanel';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { BudgetTier } from '../types/garden';
import { formatCurrencyWhole } from '../utils/currency';
import { buildWhatsAppShareUrl } from '../utils/planShare';

interface DesktopWorkbenchProps {
  onRequireAuth: () => void;
  onOpenSavedPlans: () => void;
  onEditTerrace: () => void;
}

export function DesktopWorkbench({
  onRequireAuth,
  onOpenSavedPlans,
  onEditTerrace,
}: DesktopWorkbenchProps) {
  const navigate = useNavigate();
  const { t } = useLang();
  const { currency } = useCurrency();
  const { isAuthenticated } = useAuth();
  const {
    startMode,
    budgetTier,
    potOverrides,
    selectedEntries,
    planResult,
    isCalculating,
    isActivating,
    planError,
    catalog,
    containers,
    unitCosts,
    autoSaveOnMount,
    setBudgetTier,
    setUnitCosts,
    resetUnitCosts,
    changePotSize,
    savePlanToStorage,
    activateCurrentPlan,
    recalculate,
    setAutoSaveOnMount,
  } = usePlanner();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (autoSaveOnMount && isAuthenticated && planResult) {
      savePlanToStorage(planResult);
      setStatusMessage(t.result.statusPlanSaved);
      showToast(t.result.statusPlanSaved, 'success');
      setAutoSaveOnMount(false);
    }
  }, [
    autoSaveOnMount,
    isAuthenticated,
    planResult,
    savePlanToStorage,
    setAutoSaveOnMount,
    showToast,
    t.result.statusPlanSaved,
  ]);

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

  const cocopeatExpandedL = planResult ? Math.round(planResult.soil_mix.cocopeat_kg * 12) : 0;

  const handleDownloadPdf = () => {
    setStatusMessage(t.result.statusPdfReady);
    showToast(t.result.statusPdfReady, 'info');
    window.print();
  };

  const handleSendWhatsApp = () => {
    if (!planResult) return;
    const url = buildWhatsAppShareUrl(
      planResult,
      selectedEntries,
      cocopeatExpandedL,
      {
        ...t.result,
        potsLabel: t.picker.potsLabel,
      },
      currency
    );
    window.open(url, '_blank', 'noopener,noreferrer');
    setStatusMessage(t.result.statusWhatsAppOpened);
    showToast(t.result.statusWhatsAppOpened, 'info');
  };

  const handleSavePlan = () => {
    if (!planResult) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    savePlanToStorage(planResult);
    setStatusMessage(t.result.statusPlanSaved);
    showToast(t.result.statusPlanSaved, 'success');
  };

  const handleStartGrowing = async () => {
    if (!planResult) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    const activated = await activateCurrentPlan(planResult);
    if (activated) {
      showToast(
        activated.created_count > 0
          ? `Terrace started with ${activated.created_count} live pots!`
          : 'Opened your active terrace!',
        'success'
      );
      navigate('/garden');
    }
  };

  return (
    <main className="step-enter w-full bg-bg flex flex-col">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-5 pb-24 lg:pb-8 print-container flex flex-col gap-5">
        {/* Starter Controls: Intent Bar + Goal Slider + Composable Add-On Packs */}
        <TerraceStarterBar onOpenPicker={() => setPickerOpen(true)} />

        {/* Main 2-Column Spatial Canvas + Live Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 flex flex-col gap-4">
            <TerraceGridPlanner />
          </div>

          <aside className="no-print lg:col-span-4 lg:sticky lg:top-20 rounded-2xl bg-hero-bg text-hero-text border border-hero-border p-4 sm:p-5 flex flex-col gap-4 shadow-medium">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-[11px] uppercase tracking-wider text-hero-muted">
                  Live Terrace Ledger
                </span>
                <div className="font-display text-[30px] leading-tight text-hero-numeral tabular-nums mt-0.5">
                  {planResult && selectedEntries.length > 0 ? (
                    <AnimatedNumber
                      value={planResult.cost_breakdown.total_inr}
                      format={(n) => formatCurrencyWhole(n, currency)}
                    />
                  ) : (
                    formatCurrencyWhole(0, currency)
                  )}
                </div>
                {selectedEntries.length === 0 && (
                  <p className="font-body text-[11.5px] text-hero-muted mt-0.5">
                    0 pots · Add plants to estimate
                  </p>
                )}
              </div>
              {isCalculating && (
                <span className="px-2.5 py-1 rounded-full bg-hero-border/50 text-[11px] font-label text-hero-muted">
                  Updating…
                </span>
              )}
            </div>

            <div className={selectedEntries.length === 0 ? 'opacity-70' : ''}>
              <SegmentedControl
                ariaLabel="Budget tier"
                value={budgetTier}
                onChange={(tier: BudgetTier) => setBudgetTier(tier)}
                fullWidth
                tone="hero"
                options={[
                  { id: 'starter', label: 'Starter' },
                  { id: 'balanced', label: 'Balanced' },
                  { id: 'full', label: 'Full' },
                ]}
              />
            </div>

            {planError && (
              <div className="rounded-xl bg-primary/20 border border-primary/50 p-3 text-[12.5px] text-hero-text">
                {planError}
              </div>
            )}

            {planResult && selectedEntries.length > 0 ? (
              <>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-hero-border">
                  <div className="rounded-xl bg-hero-border/35 p-2.5 border border-hero-border">
                    <div className="font-label text-[11px] text-hero-muted">Pots</div>
                    <div className="font-mono text-[15px] font-bold text-hero-text tabular-nums">
                      {planResult.total_pots}
                    </div>
                  </div>
                  <div className="rounded-xl bg-hero-border/35 p-2.5 border border-hero-border">
                    <div className="font-label text-[11px] text-hero-muted">Soil Mix</div>
                    <div className="font-mono text-[15px] font-bold text-hero-text tabular-nums">
                      {planResult.soil_mix.total_volume_liters} L
                    </div>
                  </div>
                  <div className="rounded-xl bg-hero-border/35 p-2.5 border border-hero-border">
                    <div className="font-label text-[11px] text-hero-muted">Wet Load</div>
                    <div className="font-mono text-[15px] font-bold text-hero-text tabular-nums">
                      ~{planResult.wet_weight_kg} kg
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-hero-border/25 p-3 border border-hero-border flex flex-col gap-1.5 text-[12.5px]">
                  <div className="font-label text-[11px] uppercase tracking-wider text-hero-muted">
                    40-30-30 Mix Needed
                  </div>
                  <div className="flex justify-between text-hero-text tabular-nums">
                    <span>Garden Soil</span>
                    <span className="font-mono">{planResult.soil_mix.garden_soil_kg} kg</span>
                  </div>
                  <div className="flex justify-between text-hero-text tabular-nums">
                    <span>Cocopeat (dry)</span>
                    <span className="font-mono">
                      {planResult.soil_mix.cocopeat_kg} kg (~{cocopeatExpandedL} L)
                    </span>
                  </div>
                  <div className="flex justify-between text-hero-text tabular-nums">
                    <span>Vermicompost</span>
                    <span className="font-mono">{planResult.soil_mix.vermicompost_kg} kg</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    variant="primary"
                    disabled={isActivating}
                    onClick={handleStartGrowing}
                  >
                    <MaterialIcon name="potted_plant" size={17} />
                    <span>{isActivating ? 'Starting Terrace…' : 'Start Growing'}</span>
                  </Button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSavePlan}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-hero-border bg-hero-border/30 hover:bg-hero-border/60 text-hero-text font-label text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MaterialIcon name="bookmark" size={15} />
                      <span>Save Draft</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailsOpen((o) => !o)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-hero-border bg-hero-border/30 hover:bg-hero-border/60 text-hero-text font-label text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MaterialIcon name="receipt_long" size={15} />
                      <span>{detailsOpen ? 'Hide Breakdown' : 'Shopping & Costs'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[12px]">
                    <button
                      type="button"
                      onClick={handleSendWhatsApp}
                      className="font-label text-hero-muted hover:text-hero-text inline-flex items-center gap-1 transition-colors"
                    >
                      <MaterialIcon name="share" size={14} />
                      <span>WhatsApp List</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className="font-label text-hero-muted hover:text-hero-text inline-flex items-center gap-1 transition-colors"
                    >
                      <MaterialIcon name="print" size={14} />
                      <span>Print / PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenSavedPlans}
                      className="font-label text-hero-muted hover:text-hero-text inline-flex items-center gap-1 transition-colors"
                    >
                      <MaterialIcon name="folder_open" size={14} />
                      <span>Saved</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl bg-hero-border/25 p-4 border border-hero-border text-center flex flex-col items-center gap-3">
                <p className="font-body text-[13px] text-hero-muted">
                  Pick a preset or add plants to see live soil, weight, and cost.
                </p>
                <Button variant="primary" onClick={() => setPickerOpen(true)}>
                  Pick Plants
                </Button>
              </div>
            )}
          </aside>
        </div>

        {/* Optional Collapsible Detailed Breakdown & Shopping List */}
        {detailsOpen && selectedEntries.length > 0 && (
          <div id="workbench-live-panel" className="pt-2 border-t border-border">
            <WorkbenchLivePanel
              isCalculating={isCalculating}
              selectedEntries={selectedEntries}
              planError={planError}
              planResult={planResult}
              startMode={startMode}
              budgetTier={budgetTier}
              onChangeBudgetTier={setBudgetTier}
              plantsByContainer={plantsByContainer}
              catalog={catalog}
              containers={containers}
              potOverrides={potOverrides}
              onChangePotSize={changePotSize}
              unitCosts={unitCosts}
              onChangeUnitCosts={setUnitCosts}
              onResetUnitCosts={resetUnitCosts}
              onRecalculate={recalculate}
              statusMessage={statusMessage}
              isAuthenticated={isAuthenticated}
              onDownloadPdf={handleDownloadPdf}
              onSendWhatsApp={handleSendWhatsApp}
              onSavePlan={handleSavePlan}
              onOpenSavedPlans={onOpenSavedPlans}
              onRequireAuth={onRequireAuth}
              onOpenGrid={() => setDetailsOpen(false)}
              onOpenChecklist={() => navigate('/checklist')}
              onOpenPicker={() => setPickerOpen(true)}
            />
          </div>
        )}
      </div>

      <InlinePlantPickerDrawer
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onBrowseExamples={onEditTerrace}
      />
    </main>
  );
}
