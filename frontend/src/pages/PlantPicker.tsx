import { useEffect, useMemo, useState } from 'react';
import { fetchPlants } from '../api/client';
import { MaterialIcon } from '../components/MaterialIcon';
import { PlantCard } from '../components/PlantCard';
import { filterPlantsList, PlantSearchFilterBar } from '../components/PlantSearchFilterBar';
import { StarterBundlesBar } from '../components/StarterBundlesBar';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { ApiPlant, PlantFilter, PlantId } from '../types/garden';

interface PlantPickerProps {
  selectedPlants: Record<PlantId, number>;
  onTogglePlant: (id: PlantId) => void;
  onChangeQuantity: (id: PlantId, delta: number) => void;
  onBack: () => void;
  onCalculate: () => void;
}

const SKELETON_SLOTS = ['s1', 's2', 's3', 's4', 's5', 's6'] as const;

export function PlantPicker({
  selectedPlants,
  onTogglePlant,
  onChangeQuantity,
  onBack,
  onCalculate,
}: PlantPickerProps) {
  const { t } = useLang();
  const { sunlightBand, season, applyPreset, setSunlightBand, clearPlants } = usePlanner();
  const [activeFilter, setActiveFilter] = useState<PlantFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [plants, setPlants] = useState<ApiPlant[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchPlants(activeFilter === 'this-season' ? { season } : undefined)
      .then((data) => {
        if (!cancelled) setPlants(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : t.picker.errorHint);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey, activeFilter, season, t.picker.errorHint]);

  const selectedEntries = useMemo(
    () => Object.entries(selectedPlants).filter(([, qty]) => qty > 0),
    [selectedPlants]
  );
  const selectedCount = selectedEntries.length;
  const totalPots = selectedEntries.reduce((sum, [, qty]) => sum + qty, 0);

  useEffect(() => {
    if (selectedCount === 0 && selectedOnly) {
      setSelectedOnly(false);
    }
  }, [selectedCount, selectedOnly]);

  const visiblePlants = useMemo(
    () =>
      filterPlantsList(
        plants,
        activeFilter,
        searchQuery,
        selectedPlants,
        selectedOnly,
        sunlightBand,
        season
      ),
    [plants, activeFilter, searchQuery, selectedPlants, selectedOnly, sunlightBand, season]
  );

  const selectedSummaryText =
    selectedCount === 0
      ? t.picker.selectedZero
      : `${selectedCount} ${selectedCount === 1 ? t.picker.selectedSingle : t.picker.selectedPlural} · ${totalPots} ${totalPots === 1 ? t.picker.potLabel : t.picker.potsLabel}`;

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-2xl mx-auto">
      <header className="w-full bg-bg px-4 sm:px-6 pt-5 pb-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.picker.backAriaLabel}
              className="w-11 h-11 -ml-2 rounded-full bg-transparent text-text-primary inline-flex items-center justify-center transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <MaterialIcon name="arrow_back" size={22} weight={600} />
            </button>
            <h1 className="font-display text-headline-md text-text-primary">
              {t.picker.heading}
            </h1>
          </div>
          <span className="font-label text-label-md text-text-muted tabular-nums shrink-0">
            {t.picker.stepLabel}
          </span>
        </div>

        <div
          className="w-full h-1.5 rounded-full bg-progress-track overflow-hidden"
          role="progressbar"
          aria-valuenow={100}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.picker.progressAriaLabel}
        >
          <div
            className="progress-fill h-full w-full rounded-full bg-progress-fill-color"
            style={{ transform: 'scaleX(1)' }}
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-3.5 px-4 sm:px-6 py-2.5 w-full">
        <StarterBundlesBar
          selectedPlants={selectedPlants}
          onApplyBundle={(bundlePlants, recommendedSun) => {
            applyPreset(bundlePlants);
            if (sunlightBand === 'shade') {
              setSunlightBand(recommendedSun);
            }
          }}
        />

        <PlantSearchFilterBar
          searchQuery={searchQuery}
          onChangeSearchQuery={setSearchQuery}
          activeFilter={activeFilter}
          onChangeFilter={setActiveFilter}
          filterPillLayoutId="plantFilterActivePill"
          resultCount={visiblePlants.length}
          selectedCount={selectedCount}
          selectedOnly={selectedOnly}
          onToggleSelectedOnly={() => setSelectedOnly((prev) => !prev)}
          onClearSelection={clearPlants}
          simplified
        />

        {error && (
          <div
            role="alert"
            className="warm-card w-full rounded-xl border-l-4 border-l-status-error p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <MaterialIcon name="error" size={20} filled className="text-status-error" />
              <span className="font-body text-body-md text-text-primary">
                {error} {t.picker.errorHint}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md"
            >
              {t.picker.retryButton}
            </button>
          </div>
        )}

        {isLoading ? (
          <div
            className="grid grid-cols-2 md:grid-cols-3 gap-4 pb-4"
            aria-busy="true"
            aria-label={t.picker.loadingLabel}
          >
            {SKELETON_SLOTS.map((slot) => (
              <div
                key={slot}
                className="warm-card rounded-xl p-4 h-48 flex flex-col justify-between animate-pulse"
              >
                <div className="w-11 h-11 rounded-xl bg-surface-elevated border border-border" />
                <div className="space-y-2">
                  <div className="h-4 w-3/4 rounded bg-border" />
                  <div className="h-5 w-2/3 rounded-full bg-surface" />
                  <div className="h-3 w-1/2 rounded bg-border" />
                </div>
              </div>
            ))}
          </div>
        ) : visiblePlants.length === 0 ? (
          <div className="warm-card rounded-xl p-6 text-center flex flex-col items-center gap-3">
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
          <section
            className="grid grid-cols-2 md:grid-cols-3 gap-4 items-stretch pb-4"
            aria-label={t.picker.plantsAriaLabel}
          >
            {visiblePlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                qty={selectedPlants[plant.id] || 0}
                isTipOpen={expandedTipId === plant.id}
                onTogglePlant={onTogglePlant}
                onChangeQuantity={onChangeQuantity}
                onToggleTip={(id) =>
                  setExpandedTipId((prev) => (prev === id ? null : id))
                }
                sunlightBand={sunlightBand}
              />
            ))}
          </section>
        )}
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 md:rounded-t-xl">
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-md text-text-primary tabular-nums">
            {selectedSummaryText}
          </span>
          {selectedEntries.length > 0 && (
            <span className="font-body text-[13px] text-text-muted truncate tabular-nums">
              {selectedEntries
                .map(([id, qty]) => `${id.replace(/_/g, ' ')} × ${qty}`)
                .join(', ')}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onCalculate}
          className="shrink-0 min-h-[48px] px-5 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-1 transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent whitespace-nowrap"
        >
          <span>{t.picker.calculateButton}</span>
        </button>
      </footer>
    </div>
  );
}
