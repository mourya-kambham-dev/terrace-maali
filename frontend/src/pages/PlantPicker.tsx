import { useEffect, useState } from 'react';
import { fetchPlants, PlantQueryFilters } from '../api/client';
import { PartialShadeIcon, PlantIcon, SunIcon } from '../components/BrandMark';
import { useLang } from '../context/LangContext';
import { ApiPlant, PlantFilter, PlantId } from '../types/garden';

interface PlantPickerProps {
  selectedPlants: Record<PlantId, number>;
  onTogglePlant: (id: PlantId) => void;
  onChangeQuantity: (id: PlantId, delta: number) => void;
  onBack: () => void;
  onCalculate: () => void;
}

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
        if (!cancelled) {
          setPlants(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to load plant catalog from server.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeFilter, reloadKey]);

  const filters: { id: PlantFilter; label: string }[] = [
    { id: 'all', label: t.picker.filterAll },
    { id: 'full-sun', label: t.picker.filterFullSun },
    { id: 'partial-shade', label: t.picker.filterPartialShade },
    { id: 'tough', label: t.picker.filterTough },
    { id: 'small-bags', label: t.picker.filterSmallBags },
  ];

  const selectedCount = Object.values(selectedPlants).filter((qty) => qty > 0).length;

  const selectedLabel =
    selectedCount === 0
      ? t.picker.selectedZero
      : selectedCount === 1
        ? t.picker.selectedSingle
        : `${selectedCount} ${t.picker.selectedPlural}`;

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-2xl mx-auto">
      <header className="w-full bg-bg px-5 pt-5 pb-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.picker.backAriaLabel}
              className="w-11 h-11 -ml-2 rounded-full bg-transparent text-text-primary inline-flex items-center justify-center transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                arrow_back
              </span>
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
          className="w-full h-1.5 rounded-full bg-border overflow-hidden"
          role="progressbar"
          aria-valuenow={100}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.picker.progressAriaLabel}
        >
          <div
            className="progress-fill h-full w-full rounded-full bg-secondary"
            style={{ transform: 'scaleX(1)' }}
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-5 px-5 py-3 w-full">
        <nav
          aria-label={t.picker.filtersAriaLabel}
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-5 px-5"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`shrink-0 whitespace-nowrap min-h-[44px] px-4 rounded-full font-label text-label-md inline-flex items-center justify-center transition-all duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isActive
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface text-text-primary border border-border hover:border-primary'
                }`}
              >
                <span>{filter.label}</span>
              </button>
            );
          })}
        </nav>

        {error && (
          <div
            role="alert"
            className="w-full rounded-xl bg-warning-bg border border-secondary p-4 flex items-center justify-between gap-3"
          >
            <span className="font-body text-body-md text-warning-text">
              {error} {t.picker.errorHint}
            </span>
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
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="warm-card rounded-xl p-4 h-44 flex flex-col justify-between animate-pulse"
              >
                <div className="w-11 h-11 rounded-xl bg-surface-elevated border border-border" />
                <div className="space-y-2">
                  <div className="h-4 w-3/4 rounded bg-border" />
                  <div className="h-5 w-1/2 rounded-full bg-warning-bg" />
                  <div className="h-3 w-2/3 rounded bg-border" />
                </div>
              </div>
            ))}
          </div>
        ) : plants.length === 0 ? (
          <p className="font-body text-body-md text-text-muted py-8 text-center">
            {t.picker.emptyFilter}
          </p>
        ) : (
          <section
            className="grid grid-cols-2 md:grid-cols-3 gap-4 items-stretch pb-4"
            aria-label={t.picker.plantsAriaLabel}
          >
            {plants.map((plant) => {
              const qty = selectedPlants[plant.id] || 0;
              const isSelected = qty > 0;
              const plantName = plant.name.en;
              const bagLabel = plant.recommended_container_id.replace('x', '×');

              return (
                <article
                  key={plant.id}
                  className={`relative rounded-xl p-4 flex flex-col justify-between gap-3 transition-all duration-150 ${
                    isSelected
                      ? 'warm-card-selected'
                      : 'warm-card hover:border-primary'
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onTogglePlant(plant.id)}
                    className="text-left flex flex-col gap-2.5 w-full rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {isSelected && (
                      <span
                        className="absolute top-3 right-3 w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      </span>
                    )}

                    <div
                      className="w-11 h-11 rounded-xl bg-surface-elevated border border-border flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <PlantIcon id={plant.id} />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <h2 className="font-label text-label-lg text-text-primary pr-6">
                        {plantName}
                      </h2>
                      <div>
                        {plant.sun === 'full' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning-bg text-warning-text font-label text-body-md leading-none">
                            <SunIcon />
                            <span>{t.picker.sunFull}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-info-bg text-info-text font-label text-body-md leading-none">
                            <PartialShadeIcon />
                            <span>{t.picker.sunPartial}</span>
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-md text-text-muted">
                        {t.picker.minBagPrefix} {bagLabel} {t.picker.bagUnit} ·{' '}
                        {plant.sunlight_hours}
                      </p>
                    </div>
                  </button>

                  {isSelected && (
                    <div className="w-full h-11 rounded-full bg-surface-elevated border border-border flex items-center justify-between px-1">
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(plant.id, -1)}
                        aria-label={`${t.picker.decreaseQtyPrefix} ${plantName} ${t.picker.qtySuffix}`}
                        className="w-10 h-10 rounded-full text-text-primary inline-flex items-center justify-center hover:bg-surface active:scale-95 font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        −
                      </button>
                      <span className="font-mono text-mono-md text-text-primary tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(plant.id, 1)}
                        aria-label={`${t.picker.increaseQtyPrefix} ${plantName} ${t.picker.qtySuffix}`}
                        className="w-10 h-10 rounded-full text-text-primary inline-flex items-center justify-center hover:bg-surface active:scale-95 font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        +
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-5 py-4 flex items-center justify-between gap-4 md:rounded-t-xl">
        <span className="font-label text-label-md text-text-primary tabular-nums shrink-0">
          {selectedLabel}
        </span>

        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onCalculate}
          className="min-h-[50px] px-5 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-1 transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent whitespace-nowrap"
        >
          <span>{t.picker.calculateButton}</span>
        </button>
      </footer>
    </div>
  );
}
