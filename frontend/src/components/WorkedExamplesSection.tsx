import { AnimatePresence, m } from 'framer-motion';
import { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { usePlanner } from '../context/PlannerContext';
import { PriceBenchmark, WorkedExample } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';
import { Button, Card } from './ui';
import { PriceCheckInline } from './PriceCheckLinks';
import { SoilMixVisualBar } from './SoilMixVisualBar';

interface WorkedExamplesSectionProps {
  onLoadExample: (example: WorkedExample) => void;
  compact?: boolean;
}

/** Interactive worked terrace examples: visual cost comparison + step-by-step Day 1 to harvest story. */
export function WorkedExamplesSection({
  onLoadExample,
  compact = false,
}: WorkedExamplesSectionProps) {
  const { workedExamples, priceBenchmarks, catalog } = usePlanner();
  const { formatWhole } = useCurrency();
  const [activeId, setActiveId] = useState<string>('');
  const [stepIndexByExample, setStepIndexByExample] = useState<Record<string, number>>({});
  const [showStoreLinks, setShowStoreLinks] = useState(false);

  const plantNameMap = new Map(catalog.map((p) => [p.id, p.name.en]));

  if (workedExamples.length === 0) {
    return null;
  }

  const active =
    workedExamples.find((ex) => ex.id === activeId) ?? workedExamples[0];
  const plan = active.computed_plan;
  const totalInr = plan.cost_breakdown.total_inr;
  const premixedInr = active.premixed_benchmark_inr;
  const savingsVsPremixed = Math.max(0, premixedInr - totalInr);
  const savingsPct = premixedInr > 0 ? Math.round((savingsVsPremixed / premixedInr) * 100) : 0;
  const diyBarWidthPct =
    premixedInr > 0 ? Math.min(100, Math.max(24, Math.round((totalInr / premixedInr) * 100))) : 70;

  const benchmarkMap = new Map<string, PriceBenchmark>(
    priceBenchmarks.map((b) => [b.container_id ? `container:${b.container_id}` : b.id, b])
  );

  const parseDayNumber = (label: string) => {
    const match = label.match(/\d+/);
    return match ? Number(match[0]) : 999;
  };

  // Build unified interactive story beats sorted chronologically by day
  const storyBeats = [
    ...active.timeline.map((step) => ({
      kind: 'milestone' as const,
      day: step.day,
      title: step.title,
      detail: step.detail,
    })),
    {
      kind: 'hiccup' as const,
      day: active.hiccup_and_fix.day,
      title: `Hiccup & quick fix`,
      detail: active.hiccup_and_fix.issue,
      resolution: active.hiccup_and_fix.resolution,
    },
  ].sort((a, b) => parseDayNumber(a.day) - parseDayNumber(b.day));
  const currentStepIdx = Math.min(
    storyBeats.length - 1,
    stepIndexByExample[active.id] ?? 0
  );
  const currentBeat = storyBeats[currentStepIdx];

  const setStepIdx = (idx: number) => {
    setStepIndexByExample((prev) => ({ ...prev, [active.id]: idx }));
  };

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
                onClick={() => setActiveId(ex.id)}
                className={`px-2.5 py-1 rounded-lg font-label text-[12px] border transition-colors ${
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

        <div className="rounded-xl bg-surface border border-border p-3 flex flex-col gap-2.5">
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
      className="w-full bg-bg text-text-primary py-7 sm:py-10"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
        {/* Interactive Setup Selector */}
        <div
          role="tablist"
          aria-label="Choose a worked terrace example"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {workedExamples.map((ex) => {
            const isCurrent = ex.id === active.id;
            const exTotal = ex.computed_plan.cost_breakdown.total_inr;
            return (
              <button
                key={ex.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => setActiveId(ex.id)}
                className={`text-left rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'warm-card-selected shadow-md'
                    : 'warm-card hover:border-primary'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center -space-x-2">
                    {ex.plants.map((p) => (
                      <PlantVisualThumb
                        key={p.plant_id}
                        plantId={p.plant_id}
                        plantName={plantNameMap.get(p.plant_id) ?? p.plant_id}
                        className="w-8 h-8 ring-2 ring-surface"
                        roundedClass="rounded-full"
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[16px] font-bold text-text-primary tabular-nums">
                    {formatWhole(exTotal)}
                  </span>
                </div>

                <div>
                  <div className="font-title text-[16px] font-bold text-text-primary leading-snug">
                    {ex.title}
                  </div>
                  <div className="font-body text-[12px] text-text-muted mt-0.5">
                    {ex.city_context}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Before -> Harvest Visual Strip + Make This Mine CTA */}
        <Card tone="surface" className="p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-border">
                <img
                  src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=300&q=75"
                  alt="Day 1 potting mix setup"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0.5 left-0.5 px-1.5 rounded bg-surface/90 font-mono text-[9px] text-text-primary">
                  Day 1
                </span>
              </div>
              <MaterialIcon name="arrow_forward" size={16} className="text-text-muted" />
              <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-secondary">
                <img
                  src="https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=300&q=75"
                  alt="8-week terrace harvest"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0.5 left-0.5 px-1.5 rounded bg-secondary text-on-secondary font-mono text-[9px]">
                  Harvest
                </span>
              </div>
            </div>
            <div className="min-w-0">
              <span className="font-label text-[12px] uppercase tracking-wide text-accent-text block">
                Real harvest result
              </span>
              <p className="font-body text-[14px] text-text-primary leading-snug line-clamp-2">
                {active.outcome_summary}
              </p>
            </div>
          </div>

          <Button variant="primary" onClick={() => onLoadExample(active)} className="shrink-0">
            <span>Make this mine</span>
            <MaterialIcon name="arrow_forward" size={16} />
          </Button>
        </Card>

        {/* Main Interactive Story Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Visual Proof + Interactive Day 1 -> Harvest Scrubber */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Visual Cost Comparison + Substrate Breakdown */}
            <article className="warm-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border">
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold text-text-primary leading-tight">
                    {active.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    {active.plants.map((entry) => {
                      const label =
                        plantNameMap.get(entry.plant_id) ??
                        entry.plant_id.replace(/_/g, ' ');
                      return (
                        <span
                          key={entry.plant_id}
                          className="inline-flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full bg-raised border border-border font-label text-[12px] text-text-primary"
                        >
                          <PlantVisualThumb
                            plantId={entry.plant_id}
                            plantName={label}
                            className="w-5 h-5"
                            roundedClass="rounded-full"
                          />
                          <span>
                            {label} × {entry.count}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-4 font-mono text-[13px] tabular-nums">
                  <div className="text-right">
                    <div className="font-bold text-text-primary">{plan.total_pots} pots</div>
                    <div className="text-[11px] text-text-muted">
                      {active.mode === 'scratch' ? 'New bags' : 'Own pots'}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-border" />
                  <div className="text-right">
                    <div className="font-bold text-text-primary">~{plan.wet_weight_kg} kg</div>
                    <div className="text-[11px] text-text-muted">Wet load</div>
                  </div>
                </div>
              </div>

              {/* 2-Second Visual: DIY vs Ready Potting Soil Bar */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-label text-[12px] text-text-muted">
                    Cost vs. buying pre-mixed potting soil
                  </span>
                  {savingsVsPremixed > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-savings-bg text-savings-text font-mono text-[11px] font-bold tabular-nums">
                      Save {formatWhole(savingsVsPremixed)} ({savingsPct}%)
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-24 shrink-0 font-label text-[12px] text-text-primary">
                      Mix your own
                    </span>
                    <div className="flex-1 h-7 rounded-lg bg-surface border border-border overflow-hidden p-0.5">
                      <m.div
                        key={`diy-${active.id}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${diyBarWidthPct}%` }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-md bg-primary flex items-center justify-end px-2.5"
                      >
                        <span className="font-mono text-[12px] font-bold text-on-primary tabular-nums">
                          {formatWhole(totalInr)}
                        </span>
                      </m.div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-24 shrink-0 font-label text-[12px] text-text-muted">
                      Ready mix
                    </span>
                    <div className="flex-1 h-7 rounded-lg bg-surface border border-border overflow-hidden p-0.5">
                      <div className="h-full w-full rounded-md bg-raised flex items-center justify-end px-2.5">
                        <span className="font-mono text-[12px] text-text-muted tabular-nums">
                          ~{formatWhole(premixedInr)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2-Second Visual: 40-30-30 Soil Ratio & Cocopeat 12x Swell */}
              <div className="pt-4 border-t border-border">
                <SoilMixVisualBar
                  soilKg={plan.soil_mix.garden_soil_kg}
                  cocopeatKg={plan.soil_mix.cocopeat_kg}
                  cocopeatExpandedL={Math.round(plan.soil_mix.cocopeat_kg * 12)}
                  vermicompostKg={plan.soil_mix.vermicompost_kg}
                  totalLiters={plan.soil_mix.total_volume_liters}
                />
              </div>
            </article>

            {/* Interactive Day 1 -> Harvest Stepper (One Beat at a Time) */}
            <article className="warm-card-tinted rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-[13px] text-text-primary inline-flex items-center gap-1.5">
                  <MaterialIcon name="timeline" size={18} className="text-primary" />
                  <span>Step through how it grew</span>
                </span>
                <span className="font-mono text-[12px] text-text-muted tabular-nums">
                  {currentStepIdx + 1} / {storyBeats.length}
                </span>
              </div>

              {/* Interactive Day Scrub Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {storyBeats.map((beat, idx) => {
                  const isSelected = idx === currentStepIdx;
                  const isHiccup = beat.kind === 'hiccup';
                  return (
                    <button
                      key={`${beat.day}-${idx}`}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className={`shrink-0 min-h-[36px] px-3 py-1 rounded-full font-mono text-[12px] inline-flex items-center gap-1.5 border transition-colors ${
                        isSelected
                          ? 'bg-secondary text-on-secondary border-secondary font-bold'
                          : 'bg-surface border-border text-text-primary hover:border-secondary'
                      }`}
                    >
                      <MaterialIcon name={isHiccup ? 'healing' : 'event'} size={14} />
                      <span>{beat.day}</span>
                    </button>
                  );
                })}
              </div>

              {/* Focused Single-Beat Stage */}
              <AnimatePresence mode="wait">
                <m.div
                  key={`${active.id}-${currentStepIdx}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="rounded-xl bg-surface border border-border p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-bold text-primary">
                      {currentBeat.day}
                    </span>
                    {currentBeat.kind === 'hiccup' && (
                      <span className="px-2 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11px]">
                        Real problem solved
                      </span>
                    )}
                  </div>
                  <h3 className="font-title text-[17px] font-bold text-text-primary leading-snug">
                    {currentBeat.title}
                  </h3>
                  <p className="font-body text-[14px] text-text-muted leading-relaxed">
                    {currentBeat.detail}
                  </p>
                  {currentBeat.kind === 'hiccup' && (
                    <div className="mt-1 rounded-lg bg-raised border border-border p-3 font-body text-[13px] text-text-primary">
                      <strong className="font-label text-accent-text">Fix: </strong>
                      {currentBeat.resolution}
                    </div>
                  )}
                </m.div>
              </AnimatePresence>

              {/* Stepper Controls + Outcome Summary */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={currentStepIdx === 0}
                  onClick={() => setStepIdx(Math.max(0, currentStepIdx - 1))}
                  className="min-h-[38px] px-3.5 rounded-xl bg-surface border border-border font-label text-[12px] text-text-primary inline-flex items-center gap-1 disabled:opacity-40 hover:border-primary"
                >
                  <MaterialIcon name="arrow_back" size={15} />
                  <span>Prev</span>
                </button>

                <span className="font-body text-[12px] text-text-muted text-center line-clamp-1">
                  {active.outcome_summary}
                </span>

                <button
                  type="button"
                  disabled={currentStepIdx >= storyBeats.length - 1}
                  onClick={() =>
                    setStepIdx(Math.min(storyBeats.length - 1, currentStepIdx + 1))
                  }
                  className="min-h-[38px] px-3.5 rounded-xl bg-accent text-on-accent font-label text-[12px] inline-flex items-center gap-1 disabled:opacity-40 hover:bg-accent-hover"
                >
                  <span>Next</span>
                  <MaterialIcon name="arrow_forward" size={15} />
                </button>
              </div>
            </article>
          </div>

          {/* Right 5 cols: Clean Nursery Bill + Action */}
          <aside className="lg:col-span-5 warm-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 lg:sticky lg:top-20">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h3 className="font-title text-[18px] font-bold text-text-primary">
                  Nursery bill
                </h3>
                <p className="font-body text-[12px] text-text-muted">
                  Exact quantities for this setup
                </p>
              </div>
              <span className="font-display text-[26px] font-extrabold text-text-primary tabular-nums">
                {formatWhole(totalInr)}
              </span>
            </div>

            <ul className="rounded-xl bg-surface border border-border divide-y divide-border">
              {active.mode === 'scratch' &&
                plan.containers.map((group) => (
                  <li key={group.container_id} className="px-3.5 py-2.5 flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-label text-[13px] text-text-primary">
                        {group.count} × {group.label.en}
                      </span>
                      <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                        {formatWhole(group.total_price_inr)}
                      </span>
                    </div>
                    {showStoreLinks && (
                      <PriceCheckInline
                        benchmark={benchmarkMap.get(`container:${group.container_id}`)}
                        compact
                      />
                    )}
                  </li>
                ))}

              <li className="px-3.5 py-2.5 flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-label text-[13px] text-text-primary">
                    Garden soil · {plan.soil_mix.garden_soil_kg} kg
                  </span>
                  <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                    {formatWhole(plan.cost_breakdown.garden_soil_inr)}
                  </span>
                </div>
                {showStoreLinks && (
                  <PriceCheckInline benchmark={benchmarkMap.get('garden_soil')} compact />
                )}
              </li>

              <li className="px-3.5 py-2.5 flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-label text-[13px] text-text-primary">
                    Salt-free Cocopeat · {plan.soil_mix.cocopeat_kg} kg dry
                  </span>
                  <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                    {formatWhole(plan.cost_breakdown.cocopeat_inr)}
                  </span>
                </div>
                {showStoreLinks && (
                  <PriceCheckInline benchmark={benchmarkMap.get('cocopeat')} compact />
                )}
              </li>

              <li className="px-3.5 py-2.5 flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-label text-[13px] text-text-primary">
                    Vermicompost · {plan.soil_mix.vermicompost_kg} kg + Neem ({plan.soil_mix.neem_cake_g} g)
                  </span>
                  <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                    {formatWhole(
                      plan.cost_breakdown.vermicompost_inr + plan.cost_breakdown.neem_cake_inr
                    )}
                  </span>
                </div>
                {showStoreLinks && (
                  <PriceCheckInline benchmark={benchmarkMap.get('vermicompost')} compact />
                )}
              </li>

              {plan.cost_breakdown.tier_extras_inr > 0 && (
                <li className="px-3.5 py-2.5 flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-label text-[13px] text-text-primary">
                      Starter tools + neem oil
                    </span>
                    <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                      {formatWhole(plan.cost_breakdown.tier_extras_inr)}
                    </span>
                  </div>
                  {showStoreLinks && (
                    <PriceCheckInline benchmark={benchmarkMap.get('starter_tools')} compact />
                  )}
                </li>
              )}
            </ul>

            <button
              type="button"
              onClick={() => setShowStoreLinks((prev) => !prev)}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-raised border border-border font-label text-[12px] text-accent-text inline-flex items-center justify-between gap-2 hover:border-primary transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <MaterialIcon name="storefront" size={15} />
                <span>
                  {showStoreLinks
                    ? 'Hide online store links'
                    : 'Verify rates on Amazon, Flipkart & Ugaoo'}
                </span>
              </span>
              <MaterialIcon name={showStoreLinks ? 'expand_less' : 'expand_more'} size={17} />
            </button>

            <button
              type="button"
              onClick={() => onLoadExample(active)}
              className="w-full min-h-[50px] px-5 py-2.5 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-btn-primary-hover transition-colors shadow"
            >
              <span>Customize this setup in Planner</span>
              <MaterialIcon name="arrow_forward" size={18} />
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
