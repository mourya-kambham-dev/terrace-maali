import { useState } from 'react';
import { PartialShadeIcon, PlantIcon, SunIcon } from '../components/BrandMark';
import { useLang } from '../context/LangContext';
import { PLANT_CATALOG } from '../data/plants';
import { PlantFilter, PlantId } from '../types/garden';

interface PlantPickerProps {
  selectedPlants: Record<PlantId, number>;
  onTogglePlant: (id: PlantId) => void;
  onChangeQuantity: (id: PlantId, delta: number) => void;
  onBack: () => void;
  onCalculate: () => void;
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

  const filters: { id: PlantFilter; label: string }[] = [
    { id: 'all', label: t.picker.filterAll },
    { id: 'full-sun', label: t.picker.filterFullSun },
    { id: 'partial-shade', label: t.picker.filterPartialShade },
    { id: 'tough', label: t.picker.filterTough },
    { id: 'small-bags', label: t.picker.filterSmallBags },
  ];

  const visiblePlants =
    activeFilter === 'all'
      ? PLANT_CATALOG
      : PLANT_CATALOG.filter((plant) => plant.tags.includes(activeFilter));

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

        <section
          className="grid grid-cols-2 md:grid-cols-3 gap-4 items-stretch pb-4"
          aria-label={t.picker.plantsAriaLabel}
        >
          {visiblePlants.map((plant) => {
            const qty = selectedPlants[plant.id] || 0;
            const isSelected = qty > 0;
            const plantName = t.picker.plants[plant.id];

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
                      {plant.sun === 'full-sun' ? (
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
                      {t.picker.minBagPrefix} {plant.bagSize} {t.picker.bagUnit}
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
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-5 py-4 flex items-center justify-between gap-4 md:rounded-t-xl">
        <span className="font-label text-label-md text-text-primary tabular-nums shrink-0">
          {selectedLabel}
        </span>

        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onCalculate}
          className="min-h-[50px] px-5 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-1 transition-all duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent whitespace-nowrap"
        >
          <span>{t.picker.calculateButton}</span>
        </button>
      </footer>
    </div>
  );
}
