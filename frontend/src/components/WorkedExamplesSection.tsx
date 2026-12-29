import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { usePlanner } from '../context/PlannerContext';
import { PLANT_VISUALS } from '../data/plantPhotos';
import { PlantFilter, PlantId, SunlightBand, WorkedExample } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { SlideTextButton, SlidingNumber } from './motion';
import { filterPlantsList, PlantSearchFilterBar } from './PlantSearchFilterBar';
import { PlantVisualThumb } from './PlantVisualThumb';
import { TerraceStarterBar } from './TerraceStarterBar';
import { Button, SheetDrawer } from './ui';

const QUICK_START_BUNDLES: {
  id: string;
  title: string;
  plants: Record<PlantId, number>;
  recommendedSun: SunlightBand;
}[] = [
    {
      id: 'bundle-greens',
      title: 'Fast 30-Day Leafy Greens',
      plants: { spinach: 1, fenugreek: 1, coriander: 1 },
      recommendedSun: 'partial',
    },
    {
      id: 'bundle-chutney',
      title: 'Chai & Chutney Herbs',
      plants: { coriander: 1, mint: 1, tulsi: 1 },
      recommendedSun: 'partial',
    },
    {
      id: 'bundle-tadka',
      title: 'Everyday Curry & Tadka Pots',
      plants: { curry_leaf: 1, chilli: 1, coriander: 1, tomato: 1 },
      recommendedSun: 'full',
    },
    {
      id: 'bundle-salad',
      title: 'Fresh Salad & Cherry Tomatoes',
      plants: { cherry_tomato: 1, radish: 1, spinach: 1, mint: 1 },
      recommendedSun: 'full',
    },
    {
      id: 'bundle-hardy',
      title: 'Sun-Hardy Summer Veggies',
      plants: { okra: 1, brinjal: 1, marigold: 1, lemongrass: 1 },
      recommendedSun: 'full',
    },
    {
      id: 'bundle-climbers',
      title: 'Climbing Cucumber & Gourds',
      plants: { cucumber: 1, bitter_gourd: 1, ridge_gourd: 1 },
      recommendedSun: 'full',
    },
    {
      id: 'bundle-roots',
      title: 'Carrots, Beetroot & Beans',
      plants: { carrot: 1, beetroot: 1, french_beans: 1 },
      recommendedSun: 'full',
    },
    {
      id: 'bundle-balcony-fresh',
      title: 'Balcony Herbs & Strawberries',
      plants: { sweet_basil: 1, spring_onion: 1, amaranthus: 1, strawberry: 1 },
      recommendedSun: 'partial',
    },
  ];

interface WorkedExamplesSectionProps {
  onLoadExample: (example: WorkedExample) => void;
  onContinueToPlanner?: () => void;
  compact?: boolean;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Interactive worked terrace examples: Image Accordion + card-free flexible nursery estimate. */
export function WorkedExamplesSection({
  onLoadExample,
  onContinueToPlanner,
  compact = false,
}: WorkedExamplesSectionProps) {
  const {
    workedExamples,
    catalog,
    containers,
    selectedPlants,
    selectedEntries,
    planResult,
    startMode,
    sunlightBand,
    season,
    setSunlightBand,
    togglePlant,
    changeQuantity,
    applyPreset,
    applyWorkedExample,
    clearPlants,
  } = usePlanner();
  const { formatWhole } = useCurrency();
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('');
  const [tabDirection, setTabDirection] = useState<number>(1);
  const [expandedPlantIdx, setExpandedPlantIdx] = useState<number | null>(null);
  const [accordionPage, setAccordionPage] = useState<number>(0);
  const [hasOwnPots, setHasOwnPots] = useState<boolean>(false);
  const [plantDrawerOpen, setPlantDrawerOpen] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<PlantFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOnly, setSelectedOnly] = useState<boolean>(false);
  const [headerShown, setHeaderShown] = useState<boolean>(() => !!shouldReduceMotion);
  const seededRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setHeaderShown(true);
      return;
    }
    const id = requestAnimationFrame(() => setHeaderShown(true));
    return () => cancelAnimationFrame(id);
  }, [shouldReduceMotion]);

  const plantMap = new Map(catalog.map((p) => [p.id, p]));
  const containerNameMap = new Map(containers.map((c) => [c.id, c.label.en]));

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

  const active =
    workedExamples.find((ex) => ex.id === activeId) ?? workedExamples[0];

  useEffect(() => {
    if (compact || seededRef.current || workedExamples.length === 0) return;
    seededRef.current = true;
    if (selectedEntries.length === 0) {
      applyWorkedExample(workedExamples[0]);
    }
  }, [compact, workedExamples, selectedEntries.length, applyWorkedExample]);

  useEffect(() => {
    if (compact) return;
    Object.values(PLANT_VISUALS).forEach((v) => {
      if (!v?.photoUrl) return;
      const img = new Image();
      img.src = v.photoUrl;
    });
  }, [compact]);

  if (workedExamples.length === 0) {
    return null;
  }

  const unifiedPresets = [
    ...workedExamples.map((ex) => ({
      id: ex.id,
      title: ex.title,
      plantIds: ex.plants.map((p) => p.plant_id),
      potCount: ex.plants.reduce((sum, p) => sum + p.count, 0),
      sunlight: ex.sunlight_hours_band,
      kind: 'example' as const,
      example: ex,
    })),
    ...QUICK_START_BUNDLES.map((b) => ({
      id: b.id,
      title: b.title,
      plantIds: Object.keys(b.plants),
      potCount: Object.values(b.plants).reduce((sum, n) => sum + n, 0),
      sunlight: b.recommendedSun,
      kind: 'bundle' as const,
      bundle: b,
    })),
  ];

  const selectSetup = (id: string) => {
    const prevIdx = unifiedPresets.findIndex((p) => p.id === (activeId || unifiedPresets[0]?.id));
    const nextIdx = unifiedPresets.findIndex((p) => p.id === id);
    if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
      setTabDirection(nextIdx > prevIdx ? 1 : -1);
    }
    setActiveId(id);
    setExpandedPlantIdx(null);
    setHasOwnPots(false);
    const preset = unifiedPresets.find((p) => p.id === id);
    if (!compact && preset) {
      if (preset.kind === 'example') {
        applyWorkedExample(preset.example);
      } else {
        applyPreset(preset.bundle.plants);
        if (sunlightBand === 'shade') {
          setSunlightBand(preset.bundle.recommendedSun);
        }
      }
    }
  };

  const livePlan = !compact && selectedEntries.length > 0 && planResult ? planResult : active.computed_plan;
  const plan = livePlan;
  const totalInr = plan.cost_breakdown.total_inr;
  const containersCostInr = plan.cost_breakdown.containers_inr;
  const canToggleOwnPots = compact
    ? active.mode === 'scratch' && containersCostInr > 0
    : true;
  const usingOwnPots = compact
    ? active.mode === 'existing_pots' || (canToggleOwnPots && hasOwnPots)
    : startMode === 'existing';

  const displayTotalInr =
    compact && canToggleOwnPots && hasOwnPots
      ? Math.max(0, totalInr - containersCostInr)
      : totalInr;

  const premixedInr =
    !compact && selectedEntries.length > 0 && planResult
      ? Math.round(totalInr * 1.42)
      : active.premixed_benchmark_inr;
  const savingsVsPremixed = Math.max(0, premixedInr - displayTotalInr);
  const savingsPct =
    premixedInr > 0 ? Math.round((savingsVsPremixed / premixedInr) * 100) : 0;
  const diyBarWidthPct =
    premixedInr > 0
      ? Math.min(100, Math.max(24, Math.round((displayTotalInr / premixedInr) * 100)))
      : 70;

  const savingsText = formatWhole(savingsVsPremixed);

  // Real plant photos for the interactive Image Accordion (paged 4 at a time + full crop strip below)
  const sourceEntries = !compact && selectedEntries.length > 0 ? selectedEntries : active.plants;
  const allAccordionPlants = sourceEntries.map((entry) => {
    const plantObj = plantMap.get(entry.plant_id);
    const label = plantObj?.name.en ?? entry.plant_id.replace(/_/g, ' ');
    const cid = entry.container_id || plantObj?.recommended_container_id;
    const containerLabel = usingOwnPots
      ? 'Your own pot'
      : (cid ? containerNameMap.get(cid) : undefined) ?? 'Grow bag';
    const visual = PLANT_VISUALS[entry.plant_id];
    return {
      ...entry,
      label,
      containerLabel,
      photoUrl: visual?.photoUrl,
      categoryLabel: visual?.categoryLabel,
    };
  });
  const totalPages = Math.max(1, Math.ceil(allAccordionPlants.length / 4));
  const safePage = Math.min(accordionPage, totalPages - 1);
  const pageStart = safePage * 4;
  const accordionPlants = allAccordionPlants.slice(pageStart, pageStart + 4);

  if (compact) {
    return (
      <div className="warm-card rounded-2xl p-4 flex flex-col gap-3 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[12px] text-text-muted">
            Worked setups
          </span>
          <span className="font-mono text-[11px] text-text-muted">
            {workedExamples.length} setups
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {workedExamples.map((ex) => {
            const isCurrent = ex.id === active.id;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => selectSetup(ex.id)}
                className={`px-2.5 py-1 rounded-full font-label text-[12px] border transition-colors ${isCurrent
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface border-border text-text-primary hover:border-primary'
                  }`}
              >
                {ex.title}
              </button>
            );
          })}
        </div>

        <div className="pt-2.5 border-t border-border flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-body text-[12px] text-text-muted">{active.city_context}</span>
            <SlidingNumber
              value={formatWhole(totalInr)}
              className="font-mono text-[14px] font-bold text-text-primary shrink-0"
            />
          </div>
          <p className="font-body text-[13px] text-text-primary leading-snug">
            {active.outcome_summary}
          </p>
          <Button variant="primary" fullWidth onClick={() => onLoadExample(active)}>
            <span>Make this mine</span>
            <MaterialIcon name="arrow_forward" size={16} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section
      id="worked-examples"
      aria-label="Worked Terrace Examples"
      className="w-full bg-bg text-text-primary flex-1"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6 sm:gap-8">
        {/* Top Header + Sliding Setup Switcher */}
        <header className="flex flex-col gap-4">
          <div className={`t-stagger flex flex-col gap-1.5 ${headerShown ? 'is-shown' : ''}`}>
            <h1 className="t-stagger-line t-stagger-line--1 font-display text-[26px] sm:text-[32px] lg:text-[36px] font-extrabold tracking-[-0.025em] text-text-primary leading-[1.1] text-balance">
              Pick your terrace plants &amp; setup
            </h1>
            <p className="t-stagger-line t-stagger-line--2 font-body text-[14px] sm:text-[15px] text-text-muted leading-snug max-w-2xl">
              Use the starter bar below to auto-build, slide your budget, or mix add-on packs—and check live soil weights before opening your planner.
            </p>
          </div>

          {/* 2+3+4: Intent Command Bar + Goal Slider + Composable Add-On Packs */}
          <TerraceStarterBar onOpenPicker={() => setPlantDrawerOpen(true)} />
        </header>

        {/* Unified 2-Column Stage: Image Accordion + Shimmer Savings (Left) | Card-Free Nursery Estimate (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left 7 cols */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Interactive Image Accordion (zero-flash directional cross-slide) */}
            <div className="relative overflow-hidden rounded-2xl">
              <AnimatePresence mode="popLayout" custom={tabDirection} initial={false}>
                <m.div
                  key={activeId || unifiedPresets[0]?.id}
                  custom={tabDirection}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, x: tabDirection * 24 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { opacity: 0, x: tabDirection * -24 }
                  }
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  onMouseLeave={() => setExpandedPlantIdx(null)}
                  className="acc h-[220px] sm:h-[260px] lg:h-[300px] gap-2 rounded-2xl"
                >
                {accordionPlants.map((plant, idx) => {
                  const isSingle = accordionPlants.length === 1;
                  const isExpanded = isSingle || idx === expandedPlantIdx;
                  const isResting = !isSingle && expandedPlantIdx === null;
                  const potUnit = plant.count === 1 ? 'pot' : 'pots';
                  return (
                    <m.button
                      key={plant.plant_id}
                      type="button"
                      onMouseEnter={() => setExpandedPlantIdx(idx)}
                      onFocus={() => setExpandedPlantIdx(idx)}
                      onClick={() =>
                        setExpandedPlantIdx((prev) => (prev === idx ? null : idx))
                      }
                      aria-label={`${plant.label}, ${plant.count} ${potUnit}, ${plant.containerLabel}`}
                      aria-pressed={isExpanded}
                      animate={{ flexGrow: isExpanded ? 3.2 : 1 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 165, damping: 24 }
                      }
                      className="acc-cell rounded-2xl bg-raised text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {plant.photoUrl ? (
                        <img
                          src={plant.photoUrl}
                          alt={plant.label}
                          loading="eager"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <PlantVisualThumb
                            plantId={plant.plant_id}
                            plantName={plant.label}
                            className="w-12 h-12"
                          />
                        </div>
                      )}

                      <div
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none"
                        aria-hidden="true"
                      />

                      {isExpanded && plant.categoryLabel && (
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-md font-label text-[10.5px] tracking-wide text-white/95">
                          {plant.categoryLabel}
                        </span>
                      )}

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                        {isExpanded || isResting ? (
                          <div className="min-w-0">
                            <span className="font-label text-[13.5px] sm:text-[15px] block truncate">
                              {plant.label}
                            </span>
                            {isExpanded && (
                              <span className="font-body text-[11.5px] text-white/80 block truncate">
                                {plant.containerLabel}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="sr-only">{plant.label}</span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-sm font-mono text-[11px] font-bold text-white shrink-0 tabular-nums">
                          {plant.count} {potUnit}
                        </span>
                      </div>
                    </m.button>
                  );
                })}
                </m.div>
              </AnimatePresence>
            </div>

            {/* Paging controls when > 4 crops selected */}
            {totalPages > 1 && (
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  aria-label="Previous plants"
                  disabled={safePage === 0}
                  onClick={() => {
                    setAccordionPage((p) => Math.max(0, p - 1));
                    setExpandedPlantIdx(null);
                  }}
                  className="w-7 h-7 rounded-full bg-raised border border-border hover:border-primary disabled:opacity-40 inline-flex items-center justify-center"
                >
                  <MaterialIcon name="chevron_left" size={16} />
                </button>
                <span className="font-mono text-[11px] text-text-muted tabular-nums">
                  {pageStart + 1}–{Math.min(pageStart + 4, allAccordionPlants.length)} / {allAccordionPlants.length}
                </span>
                <button
                  type="button"
                  aria-label="Next plants"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => {
                    setAccordionPage((p) => Math.min(totalPages - 1, p + 1));
                    setExpandedPlantIdx(null);
                  }}
                  className="w-7 h-7 rounded-full bg-raised border border-border hover:border-primary disabled:opacity-40 inline-flex items-center justify-center"
                >
                  <MaterialIcon name="chevron_right" size={16} />
                </button>
              </div>
            )}

            {/* DIY vs. Ready Mix Savings Visual with Shimmer Text */}
            <div className="pt-1 flex flex-col gap-3.5">
              {savingsVsPremixed > 0 && (
                <div className="font-display text-[20px] sm:text-[22px] font-extrabold tracking-[-0.02em] text-text-primary leading-snug">
                  Save{' '}
                  <span className="inline-block px-2.5 py-0.5 rounded-lg bg-savings-bg tabular-nums">
                    <span className="t-shimmer" data-text={savingsText}>
                      {savingsText}
                    </span>
                  </span>{' '}
                  <span className="font-body text-[14px] font-normal text-text-muted">
                    ({savingsPct}% less than ready potting bags)
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <span className="w-24 shrink-0 font-label text-[12.5px] text-text-primary">
                    Mix your own
                  </span>
                  <div className="flex-1 h-9 rounded-xl bg-surface overflow-hidden p-1">
                    <m.div
                      key={`diy-${active.id}-${usingOwnPots ? 'own' : 'new'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${diyBarWidthPct}%` }}
                      transition={{ duration: 0.7, ease: EASE_OUT }}
                      className="h-full rounded-lg bg-primary flex items-center justify-end px-3"
                    >
                      <span className="font-mono text-[12.5px] font-bold text-on-primary tabular-nums">
                        {formatWhole(displayTotalInr)}
                      </span>
                    </m.div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="w-24 shrink-0 font-label text-[12.5px] text-text-muted">
                    Ready mix
                  </span>
                  <div className="flex-1 h-9 rounded-xl bg-surface overflow-hidden p-1">
                    <div className="h-full w-full rounded-lg bg-raised flex items-center justify-end px-3">
                      <span className="font-mono text-[12.5px] text-text-muted tabular-nums">
                        ~{formatWhole(premixedInr)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Dark-Botanical Flexible Nursery Estimate */}
          <aside className="lg:col-span-5 h-full relative overflow-hidden rounded-3xl bg-hero-bg text-hero-text p-6 sm:p-7 shadow-xl flex flex-col justify-between gap-5">
            <div
              className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/25 pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-[12px] text-hero-muted block">
                  Estimated nursery total
                </span>
                <div className="mt-1">
                  <RollingOdometer
                    text={formatWhole(displayTotalInr)}
                    shouldReduceMotion={!!shouldReduceMotion}
                    className="font-display text-[36px] sm:text-[42px] font-extrabold tracking-[-0.03em] text-hero-text"
                  />
                </div>
              </div>
              {savingsVsPremixed > 0 && (
                <span className="px-3 py-1 rounded-full bg-hero-border font-mono text-[11.5px] font-bold text-hero-numeral tabular-nums shrink-0">
                  {savingsPct}% cheaper
                </span>
              )}
            </div>

            {/* Uncompressed Containers & 3-Col Soil Mix */}
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[11.5px] text-hero-muted">
                  Containers
                </span>
                {usingOwnPots ? (
                  <span className="font-body text-[14px] text-hero-text">
                    Reusing your own {plan.total_pots} pots
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {plan.containers.map((c) => (
                      <span
                        key={c.container_id}
                        className="px-2.5 py-1 rounded-lg bg-hero-border/70 font-body text-[12.5px] text-hero-text tabular-nums"
                      >
                        {c.count} × {c.label.en}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[11.5px] text-hero-muted">
                  Soil mix
                </span>
                <dl className="grid grid-cols-3 divide-x divide-hero-border py-3 border-y border-hero-border text-center">
                  <div className="px-2">
                    <dd className="font-mono text-[16px] font-bold text-hero-text tabular-nums">
                      ~{Math.round(plan.soil_mix.garden_soil_kg)} kg
                    </dd>
                    <dt className="font-body text-[11.5px] text-hero-muted mt-0.5">
                      Garden soil
                    </dt>
                  </div>
                  <div className="px-2">
                    <dd className="font-mono text-[16px] font-bold text-hero-text tabular-nums">
                      ~{Math.max(1, Math.round(plan.soil_mix.cocopeat_kg))} kg
                    </dd>
                    <dt className="font-body text-[11.5px] text-hero-muted mt-0.5">
                      Cocopeat
                    </dt>
                  </div>
                  <div className="px-2">
                    <dd className="font-mono text-[16px] font-bold text-hero-text tabular-nums">
                      ~{Math.round(plan.soil_mix.vermicompost_kg)} kg
                    </dd>
                    <dt className="font-body text-[11.5px] text-hero-muted mt-0.5">
                      Compost
                    </dt>
                  </div>
                </dl>
              </div>
            </div>

            <SlideTextButton
              onClick={() => {
                if (onContinueToPlanner) {
                  onContinueToPlanner();
                } else {
                  onLoadExample(active);
                }
              }}
              className="relative z-10 w-full min-h-[48px] rounded-xl text-btn-primary-text [--tm-btn-bg:var(--color-btn-primary-bg)]"
            >
              View My Plan →
            </SlideTextButton>
          </aside>
        </div>
      </div>
      {/* Scalable 3-Zone Deep-Teal Plant Browser Side-Drawer */}
      <SheetDrawer
        isOpen={plantDrawerOpen}
        onClose={() => setPlantDrawerOpen(false)}
        title="Browse & Add Plants"
        maxWidthClassName="max-w-3xl"
        variant="side"
        tone="hero"
        headerExtra={
          <PlantSearchFilterBar
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            activeFilter={activeFilter}
            onChangeFilter={setActiveFilter}
            filterPillLayoutId="workedDrawerFilterPill"
            resultCount={visiblePlants.length}
            selectedCount={selectedEntries.length}
            selectedOnly={selectedOnly}
            onToggleSelectedOnly={() => setSelectedOnly((prev) => !prev)}
            onClearSelection={clearPlants}
            sticky={false}
            dark
          />
        }
        footer={
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {selectedEntries.length > 0 && (
                <div className="flex items-center -space-x-1.5 shrink-0">
                  {selectedEntries.slice(0, 4).map((entry) => (
                    <PlantVisualThumb
                      key={entry.plant_id}
                      plantId={entry.plant_id}
                      plantName={plantMap.get(entry.plant_id)?.name.en ?? entry.plant_id}
                      className="w-7 h-7 ring-2 ring-hero-bg"
                      roundedClass="rounded-full"
                    />
                  ))}
                </div>
              )}
              <span className="font-mono text-[12px] text-hero-muted tabular-nums truncate">
                {selectedEntries.length} {selectedEntries.length === 1 ? 'crop' : 'crops'} · {totalSelectedPots}{' '}
                {totalSelectedPots === 1 ? 'pot' : 'pots'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPlantDrawerOpen(false)}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-tertiary hover:brightness-105 active:scale-[0.985] text-on-tertiary font-label text-[13.5px] font-bold transition-all shadow-md"
            >
              Done
            </button>
          </div>
        }
      >
        {visiblePlants.length === 0 ? (
          <div className="rounded-2xl bg-black/20 border border-white/10 p-8 text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-hero-muted">
              No plants match that filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
                setSelectedOnly(false);
              }}
              className="px-4 py-2 rounded-xl bg-white/12 border border-white/20 text-hero-text font-label text-[13px] hover:bg-white/20 transition-colors"
            >
              Show all plants
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {visiblePlants.map((plant, idx) => {
              const qty = selectedPlants[plant.id] || 0;
              const isSelected = qty > 0;
              const visual = PLANT_VISUALS[plant.id];
              const containerLabel =
                containerNameMap.get(plant.recommended_container_id) ?? 'Grow bag';
              const sunText = plant.sun === 'full' ? 'Full sun' : 'Partial shade';

              return (
                <m.article
                  key={plant.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(idx * 0.015, 0.14), ease: EASE_OUT }}
                  className={`group rounded-2xl overflow-hidden flex flex-col transition-all ${
                    isSelected
                      ? 'bg-[#134540] ring-2 ring-[#EDAE1C] shadow-lg'
                      : 'bg-black/25 border border-white/12 hover:border-white/30'
                  }`}
                >
                  {/* Photo-Forward Header */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!isSelected) togglePlant(plant.id);
                    }}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-black/30 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#EDAE1C]"
                  >
                    {visual?.photoUrl ? (
                      <img
                        src={visual.photoUrl}
                        alt={plant.name.en}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PlantVisualThumb
                          plantId={plant.id}
                          plantName={plant.name.en}
                          className="w-12 h-12"
                        />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-sm font-mono text-[10px] text-white/90">
                      {sunText}
                    </span>
                    {isSelected && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#EDAE1C] text-[#0A1615] font-mono text-[10.5px] font-bold tabular-nums shadow">
                        {qty} {qty === 1 ? 'pot' : 'pots'}
                      </span>
                    )}
                  </button>

                  {/* Details + Morphing Add / Stepper */}
                  <div className="p-3 flex items-center justify-between gap-2.5 flex-1">
                    <div className="min-w-0">
                      <h3 className="font-title text-[14.5px] font-bold text-hero-text leading-snug truncate">
                        {plant.name.en}
                      </h3>
                      <p className="font-body text-[11.5px] text-hero-muted leading-snug truncate mt-0.5">
                        {containerLabel}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <AnimatePresence mode="wait" initial={false}>
                        {isSelected ? (
                          <m.div
                            key="stepper"
                            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.16, ease: EASE_OUT }}
                            className="inline-flex items-center gap-0.5 rounded-full bg-[#EDAE1C] text-[#0A1615] p-0.5 shadow"
                          >
                            <button
                              type="button"
                              aria-label={`Decrease ${plant.name.en} count`}
                              onClick={() => changeQuantity(plant.id, -1)}
                              className="w-7 h-7 rounded-full hover:bg-black/10 inline-flex items-center justify-center font-mono text-[14px] font-bold transition-colors"
                            >
                              -
                            </button>
                            <m.span
                              key={qty}
                              initial={shouldReduceMotion ? false : { scale: 1.25 }}
                              animate={{ scale: 1 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                              className="w-5 text-center font-mono text-[12.5px] font-bold tabular-nums"
                            >
                              {qty}
                            </m.span>
                            <button
                              type="button"
                              aria-label={`Increase ${plant.name.en} count`}
                              onClick={() => changeQuantity(plant.id, 1)}
                              className="w-7 h-7 rounded-full hover:bg-black/10 inline-flex items-center justify-center font-mono text-[14px] font-bold transition-colors"
                            >
                              +
                            </button>
                          </m.div>
                        ) : (
                          <m.button
                            key="add"
                            type="button"
                            onClick={() => togglePlant(plant.id)}
                            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.16, ease: EASE_OUT }}
                            className="h-8 px-3 rounded-full bg-white/12 hover:bg-[#EDAE1C] hover:text-[#0A1615] text-hero-text font-label text-[12px] inline-flex items-center gap-1 transition-colors"
                          >
                            <MaterialIcon name="add" size={14} />
                            <span>Add</span>
                          </m.button>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </m.article>
              );
            })}
          </div>
        )}
      </SheetDrawer>
    </section>
  );
}

interface RollingOdometerProps {
  text: string;
  shouldReduceMotion: boolean;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/** Bencho-inspired `rolling-counter`: 0–9 vertical digit reels with staggered spring carry. */
function RollingOdometer({
  text,
  shouldReduceMotion,
  className = '',
}: RollingOdometerProps) {
  const chars = Array.from(text);

  if (shouldReduceMotion) {
    return <span className={`tabular-nums ${className}`}>{text}</span>;
  }

  return (
    <span className={`rct-window ${className}`} aria-label={text}>
      {chars.map((char, idx) => {
        const digit = Number(char);
        const isDigit = char >= '0' && char <= '9';
        if (!isDigit) {
          return (
            <span key={`sep-${idx}-${char}`} aria-hidden="true">
              {char}
            </span>
          );
        }

        const reverseIdx = chars.length - 1 - idx;
        return (
          <span key={`col-${reverseIdx}`} className="rct-col" aria-hidden="true">
            <m.span
              className="rct-strip"
              initial={false}
              animate={{ y: `-${digit * 10}%` }}
              transition={{
                type: 'spring',
                stiffness: 120,
                damping: 18,
                delay: Math.min(reverseIdx, 4) * 0.065,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </m.span>
          </span>
        );
      })}
    </span>
  );
}
