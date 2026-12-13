import { useEffect, useMemo, useState } from 'react';
import { fetchPlants } from '../api/client';
import { MaterialIcon } from '../components/MaterialIcon';
import { PlantCard } from '../components/PlantCard';
import { filterPlantsList, PlantSearchFilterBar } from '../components/PlantSearchFilterBar';
import { WorkbenchControlStrip } from '../components/WorkbenchControlStrip';
import { WorkbenchLivePanel } from '../components/WorkbenchLivePanel';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { ApiPlant, PlantFilter } from '../types/garden';
import { buildWhatsAppShareUrl } from '../utils/planShare';

const SKELETON_SLOTS = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'] as const;

interface DesktopWorkbenchProps {
  onRequireAuth: () => void;
  onOpenSavedPlans: () => void;
}

export function DesktopWorkbench({
  onRequireAuth,
  onOpenSavedPlans,
}: DesktopWorkbenchProps) {
  const { t } = useLang();
  const { isAuthenticated } = useAuth();
  const {
    startMode,
    budgetTier,
    sunlightBand,
    selectedPlants,
    potOverrides,
    selectedEntries,
    planResult,
    isCalculating,
    planError,
    catalog,
    containers,
    unitCosts,
    autoSaveOnMount,
    setStartMode,
    setBudgetTier,
    setSunlightBand,
    setUnitCosts,
    resetUnitCosts,
    togglePlant,
    changeQuantity,
    changePotSize,
    clearPlants,
    savePlanToStorage,
    recalculate,
    setAutoSaveOnMount,
  } = usePlanner();

  const [activeFilter, setActiveFilter] = useState<PlantFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [allPlants, setAllPlants] = useState<ApiPlant[]>(catalog);
  const [plantsLoading, setPlantsLoading] = useState(catalog.length === 0);
  const [plantsError, setPlantsError] = useState<string | null>(null);
  const [plantsReloadKey, setPlantsReloadKey] = useState(0);
  const [rightTab, setRightTab] = useState<'plan' | 'checklist' | 'care'>('plan');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (catalog.length > 0 && allPlants.length === 0) {
      setAllPlants(catalog);
      setPlantsLoading(false);
    }
  }, [catalog, allPlants.length]);

  useEffect(() => {
    if (catalog.length > 0 && plantsReloadKey === 0) return;
    let cancelled = false;
    setPlantsLoading(true);
    setPlantsError(null);

    fetchPlants()
      .then((data) => {
        if (!cancelled) setAllPlants(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPlantsError(err instanceof Error ? err.message : t.picker.errorHint);
        }
      })
      .finally(() => {
        if (!cancelled) setPlantsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [catalog.length, plantsReloadKey, t.picker.errorHint]);

  useEffect(() => {
    if (selectedEntries.length === 0 && selectedOnly) {
      setSelectedOnly(false);
    }
  }, [selectedEntries.length, selectedOnly]);

  useEffect(() => {
    if (autoSaveOnMount && isAuthenticated && planResult) {
      savePlanToStorage(planResult);
      setStatusMessage(t.result.statusPlanSaved);
      setAutoSaveOnMount(false);
    }
  }, [
    autoSaveOnMount,
    isAuthenticated,
    planResult,
    savePlanToStorage,
    setAutoSaveOnMount,
    t.result.statusPlanSaved,
  ]);

  const visiblePlants = useMemo(
    () => filterPlantsList(allPlants, activeFilter, searchQuery, selectedPlants, selectedOnly),
    [allPlants, activeFilter, searchQuery, selectedPlants, selectedOnly]
  );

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
    window.print();
  };

  const handleSendWhatsApp = () => {
    if (!planResult) return;
    const url = buildWhatsAppShareUrl(planResult, selectedEntries, cocopeatExpandedL, {
      ...t.result,
      potsLabel: t.picker.potsLabel,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    setStatusMessage(t.result.statusWhatsAppOpened);
  };

  const handleSavePlan = () => {
    if (!planResult) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    savePlanToStorage(planResult);
    setStatusMessage(t.result.statusPlanSaved);
  };

  return (
    <div className="step-enter max-w-7xl mx-auto px-6 py-6 print-container">
      <div className="grid grid-cols-12 gap-8 items-start">
        <section className="no-print col-span-7 flex flex-col gap-5">
          <WorkbenchControlStrip
            startMode={startMode}
            sunlightBand={sunlightBand}
            budgetTier={budgetTier}
            onChangeStartMode={setStartMode}
            onChangeSunlightBand={setSunlightBand}
            onChangeBudgetTier={setBudgetTier}
          />

          <PlantSearchFilterBar
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            activeFilter={activeFilter}
            onChangeFilter={setActiveFilter}
            filterPillLayoutId="desktopFilterActivePill"
            resultCount={visiblePlants.length}
            selectedCount={selectedEntries.length}
            selectedOnly={selectedOnly}
            onToggleSelectedOnly={() => setSelectedOnly((prev) => !prev)}
            onClearSelection={clearPlants}
          />

          {plantsError && (
            <div
              role="alert"
              className="w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-error border border-border p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <MaterialIcon name="error" size={20} filled className="text-status-error" />
                <span className="font-body text-body-md text-text-primary">
                  {plantsError} {t.picker.errorHint}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPlantsReloadKey((k) => k + 1)}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md"
              >
                {t.picker.retryButton}
              </button>
            </div>
          )}

          {plantsLoading ? (
            <div className="grid grid-cols-3 gap-4" aria-busy="true" aria-label={t.picker.loadingLabel}>
              {SKELETON_SLOTS.map((slot) => (
                <div key={slot} className="warm-card rounded-xl p-4 h-48 flex flex-col justify-between animate-pulse">
                  <div className="w-11 h-11 rounded-xl bg-surface border border-border" />
                  <div className="space-y-2">
                    <div className="h-4 w-3/4 rounded bg-border" />
                    <div className="h-5 w-2/3 rounded-full bg-tertiary-200" />
                    <div className="h-3 w-1/2 rounded bg-border" />
                  </div>
                </div>
              ))}
            </div>
          ) : visiblePlants.length === 0 ? (
            <div className="warm-card rounded-xl p-8 text-center flex flex-col items-center gap-3">
              <p className="font-body text-body-md text-text-muted">
                {t.picker.emptyFilter}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                  setSelectedOnly(false);
                }}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-label-md"
              >
                {t.picker.filterAll}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4 items-stretch" aria-label={t.picker.plantsAriaLabel}>
              {visiblePlants.map((plant) => (
                <PlantCard
                  key={plant.id}
                  plant={plant}
                  qty={selectedPlants[plant.id] || 0}
                  isTipOpen={expandedTipId === plant.id}
                  onTogglePlant={togglePlant}
                  onChangeQuantity={changeQuantity}
                  onToggleTip={(id) => setExpandedTipId((prev) => (prev === id ? null : id))}
                />
              ))}
            </div>
          )}
        </section>

        <WorkbenchLivePanel
          rightTab={rightTab}
          onChangeRightTab={setRightTab}
          isCalculating={isCalculating}
          selectedEntries={selectedEntries}
          planError={planError}
          planResult={planResult}
          startMode={startMode}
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
        />
      </div>
    </div>
  );
}
