import { useEffect, useMemo, useState } from 'react';
import { fetchPlants } from '../api/client';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { BudgetOptimizerPanel } from '../components/BudgetOptimizerPanel';
import { CareTroubleshooter } from '../components/CareTroubleshooter';
import { MaterialIcon } from '../components/MaterialIcon';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { PlantCard } from '../components/PlantCard';
import { filterPlantsList, PlantSearchFilterBar } from '../components/PlantSearchFilterBar';
import { StarterBundlesBar } from '../components/StarterBundlesBar';
import { TerraceGridPlanner } from '../components/TerraceGridPlanner';
import { TerraceLiveScene } from '../components/TerraceLiveScene';
import { Button, SegmentedControl } from '../components/ui';
import { WorkbenchLivePanel } from '../components/WorkbenchLivePanel';
import { WorkedExamplesSection } from '../components/WorkedExamplesSection';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { ApiPlant, CityId, PlantFilter, Season, StartMode, SunlightBand } from '../types/garden';
import { formatCurrencyWhole } from '../utils/currency';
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
    city,
    cities,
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
    setCity,
    setUnitCosts,
    resetUnitCosts,
    togglePlant,
    changeQuantity,
    changePotSize,
    applyPreset,
    applyWorkedExample,
    clearPlants,
    savePlanToStorage,
    recalculate,
    setAutoSaveOnMount,
  } = usePlanner();

  const [journeyMode, setJourneyMode] = useState<'plan' | 'grid' | 'care'>('plan');
  const [optimizerOpen, setOptimizerOpen] = useState(false);
  const [terraceEditorOpen, setTerraceEditorOpen] = useState(selectedEntries.length === 0);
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
            : journeyMode === 'grid'
              ? 'Arrange Your Terrace'
              : 'Care & fix growing plants'
        }
        subtitle={
          journeyMode === 'plan'
            ? 'Pick a 1-tap starter bundle, optimize for your budget, or choose crops for your city climate.'
            : journeyMode === 'grid'
              ? 'Map sun/shade/drain zones on your terrace and check wet-soil slab load & companion spacing.'
              : 'Run a 5-second physical check by growth stage, soil feel, container fit, and city climate.'
        }
        imageUrl={
          journeyMode === 'care' ? PAGE_HERO_IMAGES.care : PAGE_HERO_IMAGES.planner
        }
        imageAlt="Sunlit terrace garden grow bags and nursery plants"
      />

      {/* Tabs directly below slim header */}
      <div className="no-print w-full bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center justify-between gap-3">
          <SegmentedControl
            ariaLabel="Choose your gardening stage"
            value={journeyMode}
            onChange={setJourneyMode}
            options={[
              { id: 'plan', label: 'Plan & Mix', icon: 'shopping_bag' },
              { id: 'grid', label: 'Terrace Layout', icon: 'grid_view' },
              { id: 'care', label: 'Care & Fix', icon: 'healing' },
            ]}
          />
        </div>
      </div>

      <BudgetOptimizerPanel
        isOpen={optimizerOpen}
        onClose={() => setOptimizerOpen(false)}
        onApplied={() => setJourneyMode('plan')}
      />

      <div className="max-w-7xl w-full mx-auto px-6 py-6 print-container flex flex-col gap-5">

      {journeyMode === 'care' ? (
        <div className="max-w-3xl w-full mx-auto">
          <CareTroubleshooter />
        </div>
      ) : journeyMode === 'grid' ? (
        <TerraceGridPlanner />
      ) : (
        <div className="grid grid-cols-12 gap-8 items-start">
          <section className="no-print col-span-12 lg:col-span-7 flex flex-col gap-5">
            {/* Slim "Your terrace" summary row + expandable 3-question editor */}
            <div className="warm-card rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                    Your terrace
                  </span>
                  <span className="font-body text-[14px] font-medium text-text-primary">
                    {startMode === 'scratch' ? 'Need bags' : 'Have pots'} ·{' '}
                    {sunlightBand === 'full'
                      ? 'Sunny (6+ hrs)'
                      : sunlightBand === 'partial'
                        ? 'Partial (3–5 hrs)'
                        : 'Shady (<3 hrs)'}{' '}
                    · {cities.find((c) => c.id === city)?.name || city},{' '}
                    {season.charAt(0).toUpperCase() + season.slice(1)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setTerraceEditorOpen((v) => !v)}
                  className="min-h-[36px] px-3 py-1 rounded-xl bg-raised border border-border font-label text-[12.5px] text-accent-text hover:border-selected-border inline-flex items-center gap-1"
                >
                  <MaterialIcon name={terraceEditorOpen ? 'expand_less' : 'edit'} size={15} />
                  <span>{terraceEditorOpen ? 'Done' : 'Edit'}</span>
                </button>
              </div>

              {terraceEditorOpen && (
                <div className="pt-3 border-t border-border grid grid-cols-1 xl:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-wide text-text-muted whitespace-nowrap">
                  1. Grow bags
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
                          active ? 'bg-secondary text-on-secondary' : 'text-text-primary hover:bg-surface'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-wide text-text-muted inline-flex items-center gap-1 whitespace-nowrap">
                  <MaterialIcon name="wb_sunny" size={14} filled className="text-icon-gold" />
                  <span>2. Sunlight</span>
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
                          active ? 'bg-secondary text-on-secondary' : 'text-text-primary hover:bg-surface'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] uppercase tracking-wide text-text-muted inline-flex items-center gap-1 whitespace-nowrap">
                    <MaterialIcon name="thermostat" size={14} className="text-accent-text" />
                    <span>3. Season &amp; city</span>
                  </span>
                  <select
                    aria-label="Indian city climate"
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityId)}
                    className="px-2 py-0.5 rounded-lg bg-raised border border-border font-label text-[11px] text-text-primary focus:outline-none focus:border-selected-border"
                  >
                    {(cities.length > 0
                      ? cities
                      : [
                          { id: 'bengaluru', name: 'Bengaluru' },
                          { id: 'delhi', name: 'Delhi NCR' },
                          { id: 'mumbai', name: 'Mumbai' },
                          { id: 'chennai', name: 'Chennai' },
                          { id: 'hyderabad', name: 'Hyderabad' },
                          { id: 'pune', name: 'Pune' },
                          { id: 'kolkata', name: 'Kolkata' },
                        ]
                    ).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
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
                          active ? 'bg-secondary text-on-secondary' : 'text-text-primary hover:bg-surface'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
              )}
            </div>

            {/* Living Terrace Illustration */}
            <TerraceLiveScene
              cityLabel={cities.find((c) => c.id === city)?.name || 'Terrace'}
              season={season}
              sunlightBand={sunlightBand}
              selectedEntries={selectedEntries}
              catalog={allPlants}
            />

            {/* Step 2: 1-tap Starter Bundles */}
            <StarterBundlesBar
              selectedPlants={selectedPlants}
              onOpenOptimizer={() => setOptimizerOpen(true)}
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

            <WorkedExamplesSection compact onLoadExample={applyWorkedExample} />
          </section>

          <div id="workbench-live-panel" className="col-span-12 lg:col-span-5">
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
              onOpenGrid={() => setJourneyMode('grid')}
            />
          </div>
        </div>
      )}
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
            onClick={() =>
              document
                .getElementById('workbench-live-panel')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Review plan
          </Button>
        </div>
      )}
    </div>
  );
}
