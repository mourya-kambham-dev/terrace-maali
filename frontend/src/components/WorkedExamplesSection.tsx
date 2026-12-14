import { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { usePlanner } from '../context/PlannerContext';
import { PriceBenchmark, WorkedExample } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { PriceCheckInline } from './PriceCheckLinks';

interface WorkedExamplesSectionProps {
  onLoadExample: (example: WorkedExample) => void;
  compact?: boolean;
}

/** Worked real-world terrace examples showing exact bills, live store links, timelines, and fixes. */
export function WorkedExamplesSection({
  onLoadExample,
  compact = false,
}: WorkedExamplesSectionProps) {
  const { workedExamples, priceBenchmarks } = usePlanner();
  const { formatWhole } = useCurrency();
  const [activeId, setActiveId] = useState<string>('');

  if (workedExamples.length === 0) {
    return null;
  }

  const active =
    workedExamples.find((ex) => ex.id === activeId) ?? workedExamples[0];
  const plan = active.computed_plan;
  const savingsVsPremixed = Math.max(
    0,
    active.premixed_benchmark_inr - plan.cost_breakdown.total_inr
  );

  const benchmarkMap = new Map<string, PriceBenchmark>(
    priceBenchmarks.map((b) => [b.container_id ? `container:${b.container_id}` : b.id, b])
  );

  if (compact) {
    return (
      <div className="warm-card rounded-2xl p-4 flex flex-col gap-3 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[12px] uppercase tracking-wide text-accent-text">
            Worked Terrace Examples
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

        <div className="rounded-xl bg-surface border border-border p-3 flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-body text-[12px] text-text-muted">{active.city_context}</span>
            <span className="font-mono text-[14px] font-bold text-text-primary tabular-nums shrink-0">
              {formatWhole(plan.cost_breakdown.total_inr)}
            </span>
          </div>
          <p className="font-body text-[13px] text-text-primary leading-snug">
            {active.outcome_summary}
          </p>
          <div className="rounded-lg bg-raised border border-border p-2 font-body text-[12px] text-text-muted">
            <strong className="font-label text-text-primary">
              {active.hiccup_and_fix.day} hiccup:
            </strong>{' '}
            {active.hiccup_and_fix.issue} → {active.hiccup_and_fix.resolution}
          </div>
          <button
            type="button"
            onClick={() => onLoadExample(active)}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-accent text-on-accent font-label text-[13px] inline-flex items-center justify-center gap-1.5 hover:bg-accent-hover transition-colors"
          >
            <span>Load this plan &amp; verify prices</span>
            <MaterialIcon name="arrow_forward" size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      id="worked-examples"
      aria-label="Worked Terrace Examples"
      className="w-full bg-bg text-text-primary py-8 sm:py-12"
    >
      <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 flex flex-col gap-8">
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[12px] tracking-[0.18em] uppercase text-accent-text font-semibold">
                Worked Proof · Real Plans &amp; Prices
              </span>
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
            </div>
            <h2 className="font-display text-[28px] sm:text-[36px] lg:text-[42px] leading-[1.1] tracking-[-0.025em] font-extrabold text-text-primary text-balance">
              See exact bills, live store links, and Day 1–60 harvests.
            </h2>
            <p className="font-body text-[16px] leading-[1.6] text-text-muted text-pretty">
              Don&apos;t take our numbers on faith. Pick a worked setup below to inspect every line-item cost against real Indian garden stores and see how the plan played out from Day 1 to harvest.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose a worked terrace example"
            className="flex flex-wrap gap-2"
          >
            {workedExamples.map((ex) => {
              const isCurrent = ex.id === active.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setActiveId(ex.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl font-label text-[13px] border transition-colors ${
                    isCurrent
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-surface border-border text-text-primary hover:border-primary'
                  }`}
                >
                  {ex.title}
                </button>
              );
            })}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Itemized Bill + Live Store Verification */}
          <article className="lg:col-span-6 warm-card-tinted rounded-2xl border-t-[3px] border-t-primary p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wide text-text-muted">
                  {active.city_context}
                </div>
                <h3 className="font-title text-[20px] font-bold text-text-primary mt-0.5">
                  {active.title}
                </h3>
              </div>
              <div className="text-right">
                <div className="font-display text-[28px] font-extrabold text-text-primary tabular-nums leading-none">
                  {formatWhole(plan.cost_breakdown.total_inr)}
                </div>
                <span className="font-mono text-[11px] text-savings-text tabular-nums">
                  {savingsVsPremixed > 0
                    ? `Saves ~${formatWhole(savingsVsPremixed)} vs ready soil`
                    : `${plan.total_pots} pots · ${plan.wet_weight_kg} kg wet`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-surface border border-border p-2">
                <div className="font-mono text-[14px] font-bold text-text-primary tabular-nums">
                  {plan.total_pots} pots
                </div>
                <div className="font-body text-[11px] text-text-muted">
                  {active.mode === 'scratch' ? 'New HDPE bags' : 'Existing pots'}
                </div>
              </div>
              <div className="rounded-lg bg-surface border border-border p-2">
                <div className="font-mono text-[14px] font-bold text-text-primary tabular-nums">
                  {plan.soil_mix.total_volume_liters} L
                </div>
                <div className="font-body text-[11px] text-text-muted">40-30-30 mix</div>
              </div>
              <div className="rounded-lg bg-surface border border-border p-2">
                <div className="font-mono text-[14px] font-bold text-text-primary tabular-nums">
                  ~{plan.wet_weight_kg} kg
                </div>
                <div className="font-body text-[11px] text-text-muted">Saturated load</div>
              </div>
            </div>

            <ul className="rounded-xl bg-surface border border-border divide-y divide-border">
              {active.mode === 'scratch' &&
                plan.containers.map((group) => (
                  <li key={group.container_id} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-label text-[13px] text-text-primary">
                        {group.count} × {group.label.en}
                      </div>
                      <PriceCheckInline
                        benchmark={benchmarkMap.get(`container:${group.container_id}`)}
                        compact
                      />
                    </div>
                    <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                      {formatWhole(group.total_price_inr)}
                    </span>
                  </li>
                ))}

              <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-label text-[13px] text-text-primary">
                    Garden soil · {plan.soil_mix.garden_soil_kg} kg
                  </div>
                  <PriceCheckInline benchmark={benchmarkMap.get('garden_soil')} compact />
                </div>
                <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                  {formatWhole(plan.cost_breakdown.garden_soil_inr)}
                </span>
              </li>

              <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-label text-[13px] text-text-primary">
                    Low-EC Cocopeat · {plan.soil_mix.cocopeat_kg} kg dry
                  </div>
                  <PriceCheckInline benchmark={benchmarkMap.get('cocopeat')} compact />
                </div>
                <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                  {formatWhole(plan.cost_breakdown.cocopeat_inr)}
                </span>
              </li>

              <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-label text-[13px] text-text-primary">
                    Vermicompost · {plan.soil_mix.vermicompost_kg} kg + Neem cake ({plan.soil_mix.neem_cake_g} g)
                  </div>
                  <PriceCheckInline benchmark={benchmarkMap.get('vermicompost')} compact />
                </div>
                <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                  {formatWhole(
                    plan.cost_breakdown.vermicompost_inr + plan.cost_breakdown.neem_cake_inr
                  )}
                </span>
              </li>

              {plan.cost_breakdown.tier_extras_inr > 0 && (
                <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-label text-[13px] text-text-primary">
                      Starter tools + cold-pressed neem oil
                    </div>
                    <PriceCheckInline benchmark={benchmarkMap.get('starter_tools')} compact />
                  </div>
                  <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                    {formatWhole(plan.cost_breakdown.tier_extras_inr)}
                  </span>
                </li>
              )}
            </ul>

            <button
              type="button"
              onClick={() => onLoadExample(active)}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-btn-primary-hover transition-colors"
            >
              <span>Load this plan in Planner &amp; Customize</span>
              <MaterialIcon name="arrow_forward" size={18} />
            </button>
          </article>

          {/* Right: Outcome + Day-by-Day Timeline + Real Hiccup & Fix */}
          <article className="lg:col-span-6 warm-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="rounded-xl bg-savings-bg/60 border border-border p-3.5 flex items-start gap-2.5">
              <MaterialIcon name="eco" size={20} className="text-savings-text mt-0.5 shrink-0" />
              <div>
                <div className="font-label text-[12px] uppercase tracking-wide text-savings-text">
                  Verified Outcome
                </div>
                <p className="font-body text-[14px] text-text-primary leading-relaxed mt-0.5">
                  {active.outcome_summary}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                How it played out (Day 1 → Harvest)
              </span>
              <ol className="flex flex-col gap-2.5">
                {active.timeline.map((step) => (
                  <li
                    key={step.day}
                    className="rounded-xl bg-raised border border-border p-3 flex items-start gap-3"
                  >
                    <span className="shrink-0 font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-surface border border-border text-accent-text tabular-nums">
                      {step.day}
                    </span>
                    <div className="min-w-0">
                      <div className="font-label text-[13px] text-text-primary">
                        {step.title}
                      </div>
                      <p className="font-body text-[12px] text-text-muted leading-relaxed mt-0.5">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl bg-raised border-l-4 border-l-status-warning border border-border p-3.5 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 font-label text-[12px] text-text-primary">
                <MaterialIcon name="healing" size={16} className="text-status-warning" />
                <span>Real hiccup on {active.hiccup_and_fix.day} — and what fixed it</span>
              </div>
              <p className="font-body text-[13px] text-text-primary">
                <strong>Issue:</strong> {active.hiccup_and_fix.issue}
              </p>
              <p className="font-body text-[13px] text-text-muted">
                <strong className="text-text-primary">Fix:</strong> {active.hiccup_and_fix.resolution}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
