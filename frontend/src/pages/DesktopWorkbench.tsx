import { useEffect, useMemo, useState } from 'react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { CareTroubleshooter } from '../components/CareTroubleshooter';
import { InlinePlantPickerDrawer } from '../components/InlinePlantPickerDrawer';
import { MaterialIcon } from '../components/MaterialIcon';
import { MagneticButton, SlidingNumber, TransitionPanel, useToast } from '../components/motion';
import { SetupChecklist } from '../components/SetupChecklist';
import { TerraceGridPlanner } from '../components/TerraceGridPlanner';
import { Button, SegmentedControl } from '../components/ui';
import { WorkbenchLivePanel } from '../components/WorkbenchLivePanel';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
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
    recalculate,
    setAutoSaveOnMount,
  } = usePlanner();

  const [journeyMode, setJourneyMode] = useState<'plan' | 'grid' | 'setup' | 'care'>('plan');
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
    savePlanToStorage(planResult);
    setStatusMessage(t.result.statusPlanSaved);
    showToast(t.result.statusPlanSaved, 'success');
  };

  const totalPots = selectedEntries.reduce((sum, e) => sum + e.count, 0);

  return (
    <div className="step-enter w-full bg-bg flex flex-col">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-5 pb-24 lg:pb-6 print-container flex flex-col gap-5">
        {/* Editorial Workbench Dock: 4-Stage Switcher + In-Place Edit Trigger */}
        <header className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
          <div className="max-w-full overflow-x-auto pb-0.5">
            <SegmentedControl
              ariaLabel="Choose your gardening stage"
              value={journeyMode}
              onChange={setJourneyMode}
              options={[
                { id: 'plan', label: 'Plan & Mix', icon: 'shopping_bag' },
                { id: 'grid', label: 'Terrace Layout', icon: 'grid_view' },
                { id: 'setup', label: 'Setup Guide', icon: 'checklist' },
                { id: 'care', label: 'Care & Fix', icon: 'healing' },
              ]}
            />
          </div>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="min-h-[40px] px-4 py-1.5 rounded-full bg-surface border border-line hover:border-primary text-main font-label text-[13px] inline-flex items-center gap-2 transition-colors"
          >
            <MaterialIcon name="edit" size={14} className="text-primary" />
            <span>Edit plants &amp; setup</span>
            {totalPots > 0 && (
              <span className="ml-0.5 px-2 py-0.5 rounded-full bg-raised font-mono text-[11px] font-bold tabular-nums text-text-muted">
                <SlidingNumber value={totalPots} />
              </span>
            )}
          </button>
        </header>

      <TransitionPanel
        activeIndex={(['plan', 'grid', 'setup', 'care'] as const).indexOf(journeyMode)}
      >
        <div className="w-full flex flex-col gap-5">
          {selectedEntries.length === 0 ? (
            <div className="max-w-2xl mx-auto w-full border-y border-line py-12 px-4 text-center flex flex-col items-center gap-4">
              <p className="font-display text-[22px] text-main font-bold">
                Your drafting table is clear.
              </p>
              <p className="font-body text-body-md text-text-muted max-w-md">
                No plants selected yet. Pick a worked setup or choose your plants first.
              </p>
              <MagneticButton
                onClick={() => setPickerOpen(true)}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text font-label text-[13.5px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Pick plants &amp; setup</span>
                <MaterialIcon name="arrow_forward" size={16} />
              </MagneticButton>
            </div>
          ) : (
            <div id="workbench-live-panel">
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
                onOpenGrid={() => setJourneyMode('grid')}
                onOpenChecklist={() => setJourneyMode('setup')}
              />
            </div>
          )}
        </div>

        <TerraceGridPlanner />

        <div className="max-w-3xl w-full mx-auto">
          {planResult && selectedEntries.length > 0 ? (
            <SetupChecklist
              plan={planResult}
              startMode={startMode}
              selectedPlantIds={selectedEntries.map((e) => e.plant_id)}
            />
          ) : (
            <div className="border-y border-line py-12 px-4 text-center flex flex-col items-center gap-4">
              <p className="font-body text-body-md text-text-muted">
                Pick your terrace plants first to generate a Day 1 setup guide.
              </p>
              <MagneticButton
                onClick={() => setPickerOpen(true)}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text font-label text-[13.5px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Pick plants &amp; setup</span>
                <MaterialIcon name="arrow_forward" size={16} />
              </MagneticButton>
            </div>
          )}
        </div>

        <div className="max-w-3xl w-full mx-auto">
          <CareTroubleshooter />
        </div>
      </TransitionPanel>
      </div>

      {/* Persistent Mobile Plan Bar */}
      {journeyMode === 'plan' && planResult && selectedEntries.length > 0 && (
        <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-sm border-t border-border px-4 py-3 shadow-soft flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-display text-[20px] leading-tight text-text-primary tabular-nums">
              <AnimatedNumber
                value={planResult.cost_breakdown.total_inr}
                format={(n) => formatCurrencyWhole(n, currency)}
              />
            </div>
            <div className="font-body text-[12px] text-text-muted tabular-nums">
              {planResult.total_pots} pots · ~{planResult.wet_weight_kg} kg wet
            </div>
          </div>
          <Button
            variant="primary"
            onClick={() => setJourneyMode('grid')}
          >
            <span>Arrange</span>
            <MaterialIcon name="arrow_forward" size={15} />
          </Button>
        </div>
      )}

      <InlinePlantPickerDrawer
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onBrowseExamples={onEditTerrace}
      />
    </div>
  );
}
