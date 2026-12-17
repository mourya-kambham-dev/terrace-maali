import { m } from 'framer-motion';
import { useLang } from '../context/LangContext';
import { ApiPlant, PlantFilter, Season, SunlightBand } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

export function filterPlantsList(
  plants: ApiPlant[],
  activeFilter: PlantFilter,
  searchQuery: string,
  selectedPlants?: Record<string, number>,
  selectedOnly?: boolean,
  sunlightBand?: SunlightBand,
  season?: Season
): ApiPlant[] {
  const q = searchQuery.trim().toLowerCase();

  return plants.filter((plant) => {
    if (selectedOnly && selectedPlants && !(selectedPlants[plant.id] > 0)) {
      return false;
    }

    if (activeFilter === 'this-season' && season && plant.best_seasons) {
      if (!plant.best_seasons.includes(season)) return false;
    }
    if (activeFilter === 'fits-sun') {
      if (sunlightBand === 'partial' || sunlightBand === 'shade') {
        if (plant.sun !== 'partial') return false;
      }
    }
    if (activeFilter === 'full-sun' && plant.sun !== 'full') return false;
    if (activeFilter === 'partial-shade' && plant.sun !== 'partial') return false;
    if (activeFilter === 'tough' && !plant.tags.includes('tough')) return false;
    if (activeFilter === 'small-bags') {
      const diameter = parseInt(plant.recommended_container_id, 10);
      if (Number.isNaN(diameter) || diameter > 12) return false;
    }

    if (!q) return true;
    return (
      plant.name.en.toLowerCase().includes(q) ||
      plant.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });
}

interface PlantSearchFilterBarProps {
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  activeFilter: PlantFilter;
  onChangeFilter: (filter: PlantFilter) => void;
  filterPillLayoutId: string;
  resultCount: number;
  selectedCount: number;
  selectedOnly?: boolean;
  onToggleSelectedOnly?: () => void;
  onClearSelection?: () => void;
  sticky?: boolean;
  simplified?: boolean;
}

export function PlantSearchFilterBar({
  searchQuery,
  onChangeSearchQuery,
  activeFilter,
  onChangeFilter,
  filterPillLayoutId,
  resultCount,
  selectedCount,
  selectedOnly = false,
  onToggleSelectedOnly,
  onClearSelection,
  sticky = true,
  simplified = false,
}: PlantSearchFilterBarProps) {
  const { t } = useLang();

  const filters: { id: PlantFilter; label: string }[] = simplified
    ? [
        { id: 'all', label: t.picker.filterAll },
        { id: 'this-season', label: 'In season' },
        { id: 'fits-sun', label: 'Fits my sun' },
        { id: 'tough', label: 'Easy starters' },
      ]
    : [
        { id: 'all', label: t.picker.filterAll },
        { id: 'this-season', label: 'In season' },
        { id: 'full-sun', label: t.picker.filterFullSun },
        { id: 'partial-shade', label: t.picker.filterPartialShade },
        { id: 'tough', label: t.picker.filterTough },
        { id: 'small-bags', label: t.picker.filterSmallBags },
      ];

  return (
    <div
      className={`flex flex-col gap-2.5 ${
        sticky ? 'sticky top-0 z-10 bg-bg/95 backdrop-blur-sm py-2 -mx-1 px-1' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <MaterialIcon
            name="search"
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder={t.picker.searchPlaceholder}
            aria-label={t.picker.searchAriaLabel}
            className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl bg-surface-elevated border border-border font-body text-body-md text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-secondary-200 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              aria-label={t.picker.clearSearchAriaLabel}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full inline-flex items-center justify-center text-text-muted hover:bg-surface"
            >
              <MaterialIcon name="close" size={16} />
            </button>
          )}
        </div>

        {!simplified && selectedCount > 0 && onClearSelection && (
          <button
            type="button"
            onClick={onClearSelection}
            className="shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl border border-border bg-surface-elevated font-label text-[13px] text-primary hover:bg-surface transition-colors"
          >
            {t.workspace.clearSelection}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <nav
          aria-label={t.picker.filtersAriaLabel}
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 flex-1 min-w-0"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id && !selectedOnly;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  if (selectedOnly && onToggleSelectedOnly) {
                    onToggleSelectedOnly();
                  }
                  onChangeFilter(filter.id);
                }}
                className={`relative shrink-0 whitespace-nowrap min-h-[38px] px-3.5 rounded-full font-label text-[13px] inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isActive
                    ? 'text-on-primary'
                    : 'bg-surface text-text-primary border border-border hover:border-primary'
                }`}
              >
                {isActive && (
                  <m.span
                    layoutId={filterPillLayoutId}
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{filter.label}</span>
              </button>
            );
          })}

          {!simplified && selectedCount > 0 && onToggleSelectedOnly && (
            <button
              type="button"
              aria-pressed={selectedOnly}
              onClick={onToggleSelectedOnly}
              className={`shrink-0 whitespace-nowrap min-h-[38px] px-3.5 rounded-full font-label text-[13px] tabular-nums inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                selectedOnly
                  ? 'bg-accent text-on-accent'
                  : 'bg-surface text-text-primary border border-border hover:border-accent'
              }`}
            >
              Selected ({selectedCount})
            </button>
          )}
        </nav>

        <div className="shrink-0 flex items-center gap-2.5">
          {simplified && selectedCount > 0 && onClearSelection && (
            <button
              type="button"
              onClick={onClearSelection}
              className="font-label text-[12px] text-primary hover:underline"
            >
              Clear ({selectedCount})
            </button>
          )}
          <span className="font-label text-[12px] text-text-muted tabular-nums hidden sm:inline">
            {resultCount} {resultCount === 1 ? 'plant' : 'plants'}
          </span>
        </div>
      </div>
    </div>
  );
}
