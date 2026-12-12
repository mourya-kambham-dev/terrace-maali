import { ArrowLeft, MagnifyingGlass, WarningCircle, X } from '@phosphor-icons/react';
import { m } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { fetchPlants, PlantQueryFilters } from '../api/client';
import { PlantCard } from '../components/PlantCard';
import { useLang } from '../context/LangContext';
import { ApiPlant, PlantFilter, PlantId } from '../types/garden';

interface PlantPickerProps {
  selectedPlants: Record<PlantId, number>;
  onTogglePlant: (id: PlantId) => void;
  onChangeQuantity: (id: PlantId, delta: number) => void;
  onBack: () => void;
  onCalculate: () => void;
}

const SKELETON_SLOTS = ['s1', 's2', 's3', 's4', 's5', 's6'] as const;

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

export function PlantPicker({
  selectedPlants,
  onTogglePlant,
  onChangeQuantity,
  onBack,
  onCalculate,
}: PlantPickerProps) {
  const { t } = useLang();
  const [activeFilter, setActiveFilter] = useState<PlantFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [plants, setPlants] = useState<ApiPlant[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchPlants(toQueryFilters(activeFilter))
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
  }, [activeFilter, reloadKey, t.picker.errorHint]);

  const visiblePlants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return plants;
    return plants.filter(
      (p) =>
        p.name.en.toLowerCase().includes(q) ||
        p.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [plants, searchQuery]);

  const filters: { id: PlantFilter; label: string }[] = [
    { id: 'all', label: t.picker.filterAll },
    { id: 'full-sun', label: t.picker.filterFullSun },
    { id: 'partial-shade', label: t.picker.filterPartialShade },
    { id: 'tough', label: t.picker.filterTough },
    { id: 'small-bags', label: t.picker.filterSmallBags },
  ];

  const selectedEntries = useMemo(
    () => Object.entries(selectedPlants).filter(([, qty]) => qty > 0),
    [selectedPlants]
  );
  const selectedCount = selectedEntries.length;
  const totalPots = selectedEntries.reduce((sum, [, qty]) => sum + qty, 0);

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
              <ArrowLeft size={22} weight="bold" aria-hidden="true" />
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

      <main className="flex-1 flex flex-col gap-4 px-4 sm:px-6 py-3 w-full">
        <div className="relative w-full">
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
            className="w-full min-h-[46px] pl-10 pr-10 py-2 rounded-xl bg-surface-elevated border border-border font-body text-body-md text-text-primary placeholder:text-text-muted focus:border-secondary focus:ring-2 focus:ring-secondary-200 focus:outline-none"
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

        <nav
          aria-label={t.picker.filtersAriaLabel}
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:-mx-6 sm:px-6"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`relative shrink-0 whitespace-nowrap min-h-[42px] px-4 rounded-full font-label text-label-md inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isActive
                  ? 'text-on-primary'
                  : 'bg-surface text-text-primary border border-border hover:border-primary'
                  }`}
              >
                {isActive && (
                  <m.span
                    layoutId="plantFilterActivePill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{filter.label}</span>
              </button>
            );
          })}
        </nav>

        {error && (
          <div
            role="alert"
            className="warm-card w-full rounded-xl border-l-4 border-l-status-error p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <WarningCircle
                size={20}
                weight="fill"
                className="text-status-error shrink-0"
                aria-hidden="true"
              />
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
          <p className="font-body text-body-md text-text-muted py-8 text-center">
            {t.picker.emptyFilter}
          </p>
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
