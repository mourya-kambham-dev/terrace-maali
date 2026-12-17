import { useEffect, useMemo, useState } from 'react';
import { fetchPlants } from '../api/client';
import { CareTroubleshooter } from '../components/CareTroubleshooter';
import { MaterialIcon } from '../components/MaterialIcon';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { PlantCard } from '../components/PlantCard';
import { filterPlantsList, PlantSearchFilterBar } from '../components/PlantSearchFilterBar';
import { StarterBundlesBar } from '../components/StarterBundlesBar';
import { WorkbenchLivePanel } from '../components/WorkbenchLivePanel';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { ApiPlant, PlantFilter, Season, StartMode, SunlightBand } from '../types/garden';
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
  const { currency } = useCurrency();
  const { isAuthenticated } = useAuth();
  const {
    startMode,
    budgetTier,
    sunlightBand,
    season,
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
    setSeason,
    setUnitCosts,
    resetUnitCosts,
    togglePlant,
    changeQuantity,
    changePotSize,
    applyPreset,
    clearPlants,
    savePlanToStorage,
    recalculate,
    setAutoSaveOnMount,
  } = usePlanner();

  const [journeyMode, setJourneyMode] = useState<'plan' | 'care'>('plan');
  const [activeFilter, setActiveFilter] = useState<PlantFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [allPlants, setAllPlants] = useState<ApiPlant[]>(catalog);
  const [plantsLoading, setPlantsLoading] = useState(catalog.length === 0);
  const [plantsError, setPlantsError] = useState<string | null>(null);
  const [plantsReloadKey, setPlantsReloadKey] = useState(0);
  const [rightTab, setRightTab] = useState<'plan' | 'checklist'>('plan');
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
    () =>
      filterPlantsList(
        allPlants,
        activeFilter,
        searchQuery,
        selectedPlants,
        selectedOnly,
        sunlightBand,
        season
      ),
    [allPlants, activeFilter, searchQuery, selectedPlants, selectedOnly, sunlightBand, season]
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

  const modeChoices: { id: StartMode; label: string }[] = [
    { id: 'scratch', label: 'Need bags + soil' },
    { id: 'existing', label: 'I have pots' },
  ];

  const sunChoices: { id: SunlightBand; label: string }[] = [
    { id: 'full', label: 'Sunny (6+ hrs)' },
    { id: 'partial', label: 'Medium (3–5 hrs)' },
    { id: 'shade', label: 'Shady (<3 hrs)' },
  ];

  const seasonChoices: { id: Season; label: string }[] = [
    { id: 'summer', label: 'Summer' },
    { id: 'monsoon', label: 'Monsoon' },
    { id: 'winter', label: 'Winter' },
  ];

  return (
    <div className="step-enter w-full bg-bg flex flex-col">
      <PageHeroHeader
        compact
        title={
          journeyMode === 'plan'
            ? 'Plan your pots & soil mix'
            : 'Care & fix growing plants'
        }
        subtitle={
          journeyMode === 'plan'
            ? 'Pick a 1-tap starter bundle or individual crops to compute exact bags, 40-30-30 soil weights, and roof load.'
            : 'Run a 5-second physical check by growth stage, container fit, and leaf symptoms.'
        }
        imageUrl={
          journeyMode === 'plan' ? PAGE_HERO_IMAGES.planner : PAGE_HERO_IMAGES.care
        }
        imageAlt="Sunlit terrace garden grow bags and nursery plants"
        actions={
          <div
            role="tablist"
            aria-label="Choose your gardening stage"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/10 border border-white/20"
          >
            <button
              type="button"
              role="tab"
              aria-selected={journeyMode === 'plan'}
              onClick={() => setJourneyMode('plan')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-label text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors ${
                journeyMode === 'plan'
                  ? 'bg-primary text-on-primary shadow'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <MaterialIcon name="shopping_bag" size={16} />
              <span>Plan New Pots</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={journeyMode === 'care'}
              onClick={() => setJourneyMode('care')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-label text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors ${
                journeyMode === 'care'
                  ? 'bg-primary text-on-primary shadow'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <MaterialIcon name="healing" size={16} />
              <span>Care &amp; Fix</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl w-full mx-auto px-6 py-6 print-container flex flex-col gap-5">

      {journeyMode === 'care' ? (
        <div className="max-w-3xl w-full mx-auto">
          <CareTroubleshooter />
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-8 items-start">
          <section className="no-print col-span-7 flex flex-col gap-5">
            {/* Step 1: Calm terrace questions (Bags, Sunlight, Season) */}
            <div className="rounded-2xl bg-surface border border-border p-3.5 grid grid-cols-1 xl:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                  1. Do you need grow bags?
                </span>
                <div
                  role="radiogroup"
                  aria-label={t.setup.startModeGroupLabel}
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-raised border border-border"
                >
                  {modeChoices.map((opt) => {
                    const active = startMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setStartMode(opt.id)}
                        className={`min-h-[38px] py-1.5 px-2.5 rounded-lg font-label text-[12px] transition-colors ${
                          active ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-surface'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-wide text-text-muted inline-flex items-center gap-1">
                  <MaterialIcon name="wb_sunny" size={14} filled className="text-icon-gold" />
                  <span>2. Direct sunlight on your terrace</span>
                </span>
                <div
                  role="radiogroup"
                  aria-label={t.setup.sunlightGroupLabel}
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-raised border border-border"
                >
                  {sunChoices.map((opt) => {
                    const active = sunlightBand === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSunlightBand(opt.id)}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg font-label text-[12px] transition-colors ${
                          active ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-surface'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-wide text-text-muted inline-flex items-center gap-1">
                  <MaterialIcon name="thermostat" size={14} className="text-accent-text" />
                  <span>3. Current season</span>
                </span>
                <div
                  role="radiogroup"
                  aria-label="Current planting season"
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-raised border border-border"
                >
                  {seasonChoices.map((opt) => {
                    const active = season === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSeason(opt.id)}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg font-label text-[12px] transition-colors ${
                          active ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-surface'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 2: 1-tap Starter Bundles */}
            <StarterBundlesBar
              selectedPlants={selectedPlants}
              onApplyBundle={(bundlePlants, recommendedSun) => {
                applyPreset(bundlePlants);
                if (sunlightBand === 'shade') {
                  setSunlightBand(recommendedSun);
                }
              }}
            />

            {/* Simplified Search & 3 Human Filters */}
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
              simplified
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
                  <div key={slot} className="warm-card rounded-xl p-4 h-44 flex flex-col justify-between animate-pulse">
                    <div className="w-10 h-10 rounded-xl bg-surface border border-border" />
                    <div className="space-y-2">
                      <div className="h-4 w-3/4 rounded bg-border" />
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
              <div className="grid grid-cols-3 gap-3.5 items-stretch" aria-label={t.picker.plantsAriaLabel}>
                {visiblePlants.map((plant) => (
                  <PlantCard
                    key={plant.id}
                    plant={plant}
                    qty={selectedPlants[plant.id] || 0}
                    isTipOpen={expandedTipId === plant.id}
                    onTogglePlant={togglePlant}
                    onChangeQuantity={changeQuantity}
                    onToggleTip={(id) => setExpandedTipId((prev) => (prev === id ? null : id))}
                    sunlightBand={sunlightBand}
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
          />
        </div>
      )}
      </div>
    </div>
  );
}
