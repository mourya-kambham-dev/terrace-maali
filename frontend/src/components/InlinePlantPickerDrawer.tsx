import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { PLANT_VISUALS } from '../data/plantPhotos';
import { PlantFilter, Season, SunlightBand } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { filterPlantsList, PlantSearchFilterBar } from './PlantSearchFilterBar';
import { PlantVisualThumb } from './PlantVisualThumb';
import { SheetDrawer } from './ui';

interface InlinePlantPickerDrawerProps {
  open: boolean;
  onClose: () => void;
  onBrowseExamples?: () => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * In-place plant & setup drawer so users can tweak plants, pot counts,
 * sunlight, and season without leaving the workbench.
 */
export function InlinePlantPickerDrawer({
  open,
  onClose,
  onBrowseExamples,
}: InlinePlantPickerDrawerProps) {
  const {
    catalog,
    containers,
    selectedPlants,
    selectedEntries,
    potOverrides,
    startMode,
    sunlightBand,
    season,
    setStartMode,
    setSunlightBand,
    setSeason,
    togglePlant,
    changeQuantity,
    changePotSize,
    clearPlants,
  } = usePlanner();
  const shouldReduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<PlantFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOnly, setSelectedOnly] = useState<boolean>(false);

  const containerNameMap = useMemo(
    () => new Map(containers.map((c) => [c.id, c.label.en])),
    [containers]
  );

  const visiblePlants = useMemo(
    () =>
      filterPlantsList(
        catalog,
        activeFilter,
        searchQuery,
        selectedPlants,
        selectedOnly,
        sunlightBand,
        season
      ),
    [catalog, activeFilter, searchQuery, selectedPlants, selectedOnly, sunlightBand, season]
  );

  const totalSelectedPots = selectedEntries.reduce((sum, e) => sum + e.count, 0);

  return (
    <SheetDrawer
      isOpen={open}
      onClose={onClose}
      variant="side"
      maxWidthClassName="max-w-xl"
      title="Edit plants & setup"
      headerExtra={
        <span className="font-mono text-[12px] text-text-muted tabular-nums">
          {selectedEntries.length} {selectedEntries.length === 1 ? 'plant' : 'plants'} · {totalSelectedPots} {totalSelectedPots === 1 ? 'pot' : 'pots'}
        </span>
      }
      footer={
        <div className="flex items-center justify-between gap-3">
          {onBrowseExamples ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseExamples();
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-full border border-border hover:border-primary font-label text-[12.5px] text-text-muted hover:text-text-primary transition-colors"
            >
              Starter bundles →
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-full bg-primary text-white font-label text-[13px] font-bold hover:opacity-95 transition-opacity"
          >
            Done ({totalSelectedPots} {totalSelectedPots === 1 ? 'pot' : 'pots'})
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Quick Setup Controls: Pot Mode, Sunlight & Season */}
        <div className="rounded-2xl bg-raised/60 border border-border p-3 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-full bg-surface border border-border">
              <button
                type="button"
                onClick={() => setStartMode('scratch')}
                className={`min-h-[34px] px-3 py-1 rounded-full font-label text-[12px] transition-colors ${
                  startMode === 'scratch'
                    ? 'bg-primary text-white'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                Need new bags
              </button>
              <button
                type="button"
                onClick={() => setStartMode('existing')}
                className={`min-h-[34px] px-3 py-1 rounded-full font-label text-[12px] transition-colors ${
                  startMode === 'existing'
                    ? 'bg-primary text-white'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                Already have pots
              </button>
            </div>

            <select
              aria-label="Planting season"
              value={season}
              onChange={(e) => setSeason(e.target.value as Season)}
              className="min-h-[36px] px-3 py-1 rounded-full bg-surface border border-border font-label text-[12px] text-text-primary focus:outline-none focus:border-primary"
            >
              <option value="summer">Summer</option>
              <option value="monsoon">Monsoon</option>
              <option value="winter">Winter</option>
            </select>
          </div>

          <div className="inline-flex p-0.5 rounded-full bg-surface border border-border self-start flex-wrap">
            {(
              [
                { id: 'full', label: 'Sunny 6+h' },
                { id: 'partial', label: 'Medium 3–5h' },
                { id: 'shade', label: 'Shady <3h' },
              ] as { id: SunlightBand; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSunlightBand(opt.id)}
                className={`min-h-[34px] px-3 py-1 rounded-full font-label text-[12px] transition-colors ${
                  sunlightBand === opt.id
                    ? 'bg-secondary/15 text-secondary font-bold'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filter */}
        <PlantSearchFilterBar
          searchQuery={searchQuery}
          onChangeSearchQuery={setSearchQuery}
          activeFilter={activeFilter}
          onChangeFilter={setActiveFilter}
          filterPillLayoutId="inline-plant-picker-filter"
          resultCount={visiblePlants.length}
          selectedOnly={selectedOnly}
          onToggleSelectedOnly={() => setSelectedOnly((p) => !p)}
          selectedCount={selectedEntries.length}
          onClearSelection={clearPlants}
          sticky={false}
        />

        {/* Plant Cards Grid */}
        {visiblePlants.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-6 text-center font-body text-[13px] text-text-muted">
            No plants match your current filter. Try clearing the search or switching sunlight.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visiblePlants.map((plant) => {
              const qty = selectedPlants[plant.id] || 0;
              const isSelected = qty > 0;
              const visual = PLANT_VISUALS[plant.id];
              const containerLabel =
                containerNameMap.get(plant.recommended_container_id) ?? 'Grow bag';

              return (
                <article
                  key={plant.id}
                  className={`rounded-2xl overflow-hidden border flex items-center justify-between gap-3 p-2.5 transition-colors ${
                    isSelected
                      ? 'bg-raised/80 border-primary/60'
                      : 'bg-surface border-border hover:border-selected-border'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!isSelected) togglePlant(plant.id);
                    }}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-raised shrink-0">
                      {visual?.photoUrl ? (
                        <img
                          src={visual.photoUrl}
                          alt={plant.name.en}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <PlantVisualThumb
                            plantId={plant.id}
                            plantName={plant.name.en}
                            className="w-8 h-8"
                          />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-label text-[13.5px] font-bold text-text-primary truncate">
                        {plant.name.en}
                      </h3>
                      <p className="font-body text-[11.5px] text-text-muted truncate">
                        {containerLabel} · {plant.sun === 'full' ? 'Full sun' : 'Partial shade'}
                      </p>
                      {isSelected && containers.length > 0 && (
                        <select
                          aria-label={`Pot size for ${plant.name.en}`}
                          value={potOverrides[plant.id] || plant.recommended_container_id}
                          onChange={(e) => changePotSize(plant.id, e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1.5 h-7 max-w-full rounded-lg bg-surface border border-border px-2 font-label text-[11px] text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          {containers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label.en}
                              {c.id === plant.recommended_container_id ? ' (Rec)' : ''}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </button>

                  <div className="shrink-0">
                    <AnimatePresence mode="wait" initial={false}>
                      {isSelected ? (
                        <m.div
                          key="stepper"
                          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.92 }}
                          transition={{ duration: 0.14, ease: EASE_OUT }}
                          className="inline-flex items-center gap-0.5 rounded-full bg-primary text-white p-0.5"
                        >
                          <button
                            type="button"
                            aria-label={`Decrease ${plant.name.en} count`}
                            onClick={() => changeQuantity(plant.id, -1)}
                            className="w-8 h-8 rounded-full hover:bg-black/15 inline-flex items-center justify-center font-mono text-[14px] font-bold"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-mono text-[12.5px] font-bold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${plant.name.en} count`}
                            onClick={() => changeQuantity(plant.id, 1)}
                            className="w-8 h-8 rounded-full hover:bg-black/15 inline-flex items-center justify-center font-mono text-[14px] font-bold"
                          >
                            +
                          </button>
                        </m.div>
                      ) : (
                        <m.button
                          key="add"
                          type="button"
                          onClick={() => togglePlant(plant.id)}
                          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.92 }}
                          transition={{ duration: 0.14, ease: EASE_OUT }}
                          className="min-h-[36px] px-3 rounded-full bg-raised border border-border hover:border-primary text-text-primary font-label text-[12px] inline-flex items-center gap-1 transition-colors"
                        >
                          <MaterialIcon name="add" size={14} />
                          <span>Add</span>
                        </m.button>
                      )}
                    </AnimatePresence>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </SheetDrawer>
  );
}
