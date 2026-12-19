import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { usePlanner } from '../context/PlannerContext';
import { PLANT_VISUALS } from '../data/plantPhotos';
import { WorkedExample } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';
import { Button } from './ui';

interface WorkedExamplesSectionProps {
  onLoadExample: (example: WorkedExample) => void;
  compact?: boolean;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Interactive worked terrace examples: Image Accordion + card-free flexible nursery estimate. */
export function WorkedExamplesSection({
  onLoadExample,
  compact = false,
}: WorkedExamplesSectionProps) {
  const { workedExamples, catalog, containers } = usePlanner();
  const { formatWhole } = useCurrency();
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('');
  const [expandedPlantIdx, setExpandedPlantIdx] = useState<number | null>(null);
  const [hasOwnPots, setHasOwnPots] = useState<boolean>(false);
  const [headerShown, setHeaderShown] = useState<boolean>(() => !!shouldReduceMotion);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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

  if (workedExamples.length === 0) {
    return null;
  }

  const active =
    workedExamples.find((ex) => ex.id === activeId) ?? workedExamples[0];

  const selectSetup = (id: string) => {
    setActiveId(id);
    setExpandedPlantIdx(null);
    setHasOwnPots(false);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = workedExamples.length;
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % count;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + count) % count;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = count - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    selectSetup(workedExamples[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const plan = active.computed_plan;
  const totalInr = plan.cost_breakdown.total_inr;
  const containersCostInr = plan.cost_breakdown.containers_inr;
  const canToggleOwnPots = active.mode === 'scratch' && containersCostInr > 0;
  const usingOwnPots = active.mode === 'existing_pots' || (canToggleOwnPots && hasOwnPots);

  const displayTotalInr =
    canToggleOwnPots && hasOwnPots
      ? Math.max(0, totalInr - containersCostInr)
      : totalInr;

  const premixedInr = active.premixed_benchmark_inr;
  const savingsVsPremixed = Math.max(0, premixedInr - displayTotalInr);
  const savingsPct =
    premixedInr > 0 ? Math.round((savingsVsPremixed / premixedInr) * 100) : 0;
  const diyBarWidthPct =
    premixedInr > 0
      ? Math.min(100, Math.max(24, Math.round((displayTotalInr / premixedInr) * 100)))
      : 70;

  const savingsText = formatWhole(savingsVsPremixed);

  // Up to 4 real plant photos for the interactive Image Accordion
  const accordionPlants = active.plants.slice(0, 4).map((entry) => {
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
                className={`px-2.5 py-1 rounded-full font-label text-[12px] border transition-colors ${
                  isCurrent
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
            <span className="font-mono text-[14px] font-bold text-text-primary tabular-nums shrink-0">
              {formatWhole(totalInr)}
            </span>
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
              Estimate before you visit the nursery
            </h1>
            <p className="t-stagger-line t-stagger-line--2 font-body text-[14px] sm:text-[15px] text-text-muted leading-snug max-w-xl">
              Skip hours of searching—check pot sizes, soil kilos, and a fair total, then continue to the Planner when ready.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose a worked terrace example"
            className="flex items-center gap-2 overflow-x-auto lg:flex-wrap no-scrollbar py-0.5"
          >
            {workedExamples.map((ex, idx) => {
              const isCurrent = ex.id === active.id;
              return (
                <button
                  key={ex.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  tabIndex={isCurrent ? 0 : -1}
                  aria-selected={isCurrent}
                  onClick={() => selectSetup(ex.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-left transition-colors ${
                    isCurrent
                      ? 'border-primary text-on-primary'
                      : 'bg-surface border-border text-text-primary hover:border-primary/60'
                  }`}
                >
                  {isCurrent && (
                    <m.span
                      layoutId="worked-setup-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center -space-x-1.5">
                    {ex.plants.slice(0, 3).map((p) => (
                      <PlantVisualThumb
                        key={p.plant_id}
                        plantId={p.plant_id}
                        plantName={plantMap.get(p.plant_id)?.name.en ?? p.plant_id}
                        className="w-5 h-5 ring-1 ring-surface"
                        roundedClass="rounded-full"
                      />
                    ))}
                  </span>
                  <span className="relative z-10 font-label text-[13px] whitespace-nowrap">
                    {ex.title}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Unified 2-Column Stage: Image Accordion + Shimmer Savings (Left) | Card-Free Nursery Estimate (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 cols */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Interactive Image Accordion (equal widths at rest so every plant—including the 1st—animates on hover/tap) */}
            <AnimatePresence mode="wait">
              <m.div
                key={active.id}
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.3 }}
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
          <aside className="lg:col-span-5 lg:sticky lg:top-20 relative overflow-hidden rounded-3xl bg-hero-bg text-hero-text p-6 sm:p-7 shadow-xl flex flex-col gap-5">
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

            {/* Flexible "Have own pots?" toggle */}
            {canToggleOwnPots && (
              <div className="relative z-10 inline-flex p-1 rounded-full bg-black/20 self-start">
                <button
                  type="button"
                  onClick={() => setHasOwnPots(false)}
                  className={`px-3 py-1.5 rounded-full font-label text-[12px] transition-colors ${
                    !hasOwnPots
                      ? 'bg-white/15 text-hero-text'
                      : 'text-hero-muted hover:text-hero-text'
                  }`}
                >
                  Need new bags
                </button>
                <button
                  type="button"
                  onClick={() => setHasOwnPots(true)}
                  className={`px-3 py-1.5 rounded-full font-label text-[12px] transition-colors ${
                    hasOwnPots
                      ? 'bg-white/15 text-hero-text'
                      : 'text-hero-muted hover:text-hero-text'
                  }`}
                >
                  Already have pots
                </button>
              </div>
            )}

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

            <button
              type="button"
              onClick={() => onLoadExample(active)}
              className="group relative z-10 w-full min-h-[52px] px-5 py-3 rounded-2xl bg-tertiary hover:brightness-105 active:scale-[0.985] text-on-tertiary font-label text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-all shadow-lg"
            >
              <span>Continue to Planner</span>
              <MaterialIcon
                name="arrow_forward"
                size={18}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          </aside>
        </div>
      </div>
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
