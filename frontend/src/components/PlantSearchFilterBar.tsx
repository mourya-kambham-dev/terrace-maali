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
  dark?: boolean;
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
  dark = false,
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
            className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${
              dark ? 'text-hero-muted' : 'text-text-muted'
            }`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder={t.picker.searchPlaceholder}
            aria-label={t.picker.searchAriaLabel}
            className={`w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl border font-body text-body-md focus:outline-none transition-colors ${
              dark
                ? 'bg-black/25 border-white/15 text-hero-text placeholder:text-hero-muted/70 focus:border-[#EDAE1C] focus:ring-1 focus:ring-[#EDAE1C]/50'
                : 'bg-surface-elevated border-border text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-secondary-200'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              aria-label={t.picker.clearSearchAriaLabel}
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors ${
                dark ? 'text-hero-muted hover:bg-white/10 hover:text-hero-text' : 'text-text-muted hover:bg-surface'
              }`}
            >
              <MaterialIcon name="close" size={16} />
            </button>
          )}
        </div>

        {!simplified && selectedCount > 0 && onClearSelection && (
          <button
            type="button"
            onClick={onClearSelection}
            className={`shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl border font-label text-[13px] transition-colors ${
              dark
                ? 'border-white/15 bg-white/8 text-[#FFDC80] hover:bg-white/15'
                : 'border-border bg-surface-elevated text-primary hover:bg-surface'
            }`}
          >
            {t.workspace.clearSelection}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <nav
          aria-label={t.picker.filtersAriaLabel}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 flex-1 min-w-0"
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
                className={`relative shrink-0 whitespace-nowrap min-h-[36px] px-3.5 rounded-full font-label text-[12.5px] inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  dark
                    ? isActive
                      ? 'text-[#0A1615] font-bold focus-visible:outline-[#EDAE1C]'
                      : 'bg-white/8 text-hero-text border border-white/15 hover:border-[#EDAE1C]/60 focus-visible:outline-[#EDAE1C]'
                    : isActive
                      ? 'text-on-primary focus-visible:outline-accent'
                      : 'bg-surface text-text-primary border border-border hover:border-primary focus-visible:outline-accent'
                }`}
              >
                {isActive && (
                  <m.span
                    layoutId={filterPillLayoutId}
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className={`absolute inset-0 rounded-full ${dark ? 'bg-[#EDAE1C]' : 'bg-primary'}`}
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
              className={`shrink-0 whitespace-nowrap min-h-[36px] px-3.5 rounded-full font-label text-[12.5px] tabular-nums inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] ${
                dark
                  ? selectedOnly
                    ? 'bg-[#76B5B0] text-[#0A1615] font-bold'
                    : 'bg-white/8 text-[#A7D2CE] border border-[#76B5B0]/40 hover:border-[#76B5B0]'
                  : selectedOnly
                    ? 'bg-accent text-on-accent'
                    : 'bg-surface text-text-primary border border-border hover:border-accent'
              }`}
            >
              Selected ({selectedCount})
            </button>
          )}
        </nav>

        <div className="shrink-0 flex items-center gap-2.5 pl-1">
          {simplified && selectedCount > 0 && onClearSelection && (
            <button
              type="button"
              onClick={onClearSelection}
              className={`font-label text-[12px] hover:underline ${
                dark ? 'text-[#FFDC80]' : 'text-primary'
              }`}
            >
              Clear ({selectedCount})
            </button>
          )}
          <span
            className={`font-mono text-[11.5px] tabular-nums hidden sm:inline ${
              dark ? 'text-hero-muted' : 'text-text-muted'
            }`}
          >
            {resultCount} {resultCount === 1 ? 'plant' : 'plants'}
          </span>
        </div>
      </div>
    </div>
  );
}
