import { MagnifyingGlass, WarningCircle, X } from '@phosphor-icons/react';
import { m } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { fetchPlants, PlantQueryFilters } from '../api/client';
import { PlantCard } from '../components/PlantCard';
import { WorkbenchControlStrip } from '../components/WorkbenchControlStrip';
import { WorkbenchLivePanel } from '../components/WorkbenchLivePanel';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { ApiPlant, PlantFilter } from '../types/garden';
import { buildWhatsAppShareUrl } from '../utils/planShare';

const SKELETON_SLOTS = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'] as const;

function toQueryFilters(filter: PlantFilter): PlantQueryFilters | undefined {
  switch (filter) {
    case 'full-sun':
      return { sun: 'full' };
    case 'partial-shade':
      return { sun: 'partial' };
    case 'tough':
      return { tag: 'tough' };
    case 'small-bags':
      return { max_bag: 12 };
    default:
      return undefined;
  }
}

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
    autoSaveOnMount,
    setStartMode,
    setBudgetTier,
    setSunlightBand,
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
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [filteredPlants, setFilteredPlants] = useState<ApiPlant[]>([]);
  const [plantsLoading, setPlantsLoading] = useState(true);
  const [plantsError, setPlantsError] = useState<string | null>(null);
  const [plantsReloadKey, setPlantsReloadKey] = useState(0);
  const [rightTab, setRightTab] = useState<'plan' | 'checklist'>('plan');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPlantsLoading(true);
    setPlantsError(null);

    fetchPlants(toQueryFilters(activeFilter))
      .then((data) => {
        if (!cancelled) setFilteredPlants(data);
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
  }, [activeFilter, plantsReloadKey, t.picker.errorHint]);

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

  const visiblePlants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredPlants;
    return filteredPlants.filter(
      (p) =>
        p.name.en.toLowerCase().includes(q) ||
        p.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [filteredPlants, searchQuery]);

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

  const filterChips: { id: PlantFilter; label: string }[] = [
    { id: 'all', label: t.picker.filterAll },
    { id: 'full-sun', label: t.picker.filterFullSun },
    { id: 'partial-shade', label: t.picker.filterPartialShade },
    { id: 'tough', label: t.picker.filterTough },
    { id: 'small-bags', label: t.picker.filterSmallBags },
  ];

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

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="relative flex-1">
                <MagnifyingGlass
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.picker.searchPlaceholder}
                  aria-label={t.picker.searchAriaLabel}
                  className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl bg-surface-elevated border border-border font-body text-body-md text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-secondary-200 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.picker.clearSearchAriaLabel}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full inline-flex items-center justify-center text-text-muted hover:bg-surface"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>

              {selectedEntries.length > 0 && (
                <button
                  type="button"
                  onClick={clearPlants}
                  className="shrink-0 px-3 py-2 rounded-xl border border-border bg-surface-elevated font-label text-[13px] text-primary hover:bg-surface transition-colors"
                >
                  {t.workspace.clearSelection}
                </button>
              )}
            </div>

            <nav aria-label={t.picker.filtersAriaLabel} className="flex flex-wrap items-center gap-2">
              {filterChips.map((chip) => {
                const isActive = activeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(chip.id)}
                    className={`relative whitespace-nowrap min-h-[38px] px-4 rounded-full font-label text-[13px] inline-flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                      isActive
                        ? 'text-on-primary'
                        : 'bg-surface text-text-primary border border-border hover:border-primary'
                    }`}
                  >
                    {isActive && (
                      <m.span
                        layoutId="desktopFilterActivePill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{chip.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {plantsError && (
            <div
              role="alert"
              className="w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-error border border-border p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <WarningCircle size={20} weight="fill" className="text-status-error shrink-0" aria-hidden="true" />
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
            <p className="font-body text-body-md text-text-muted py-10 text-center warm-card rounded-xl">
              {t.picker.emptyFilter}
            </p>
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
          onRecalculate={recalculate}
          statusMessage={statusMessage}
          isAuthenticated={isAuthenticated}
          onDownloadPdf={handleDownloadPdf}
          onSendWhatsApp={handleSendWhatsApp}
          onSavePlan={handleSavePlan}
          onOpenSavedPlans={onOpenSavedPlans}
        />
      </div>
    </div>
  );
}
