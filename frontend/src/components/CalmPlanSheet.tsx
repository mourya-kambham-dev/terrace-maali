import { AnimatePresence, m } from 'framer-motion';
import { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import {
  ApiContainer,
  ApiPlant,
  BudgetTier,
  PlanResponseData,
  PlantId,
  StartMode,
  UnitCostOverrides,
} from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import {
  MathBreakdownDrawer,
  PlanShareActions,
  PotSizeCustomizerCard,
} from './PlanResultCards';
import { PriceVerificationPanel } from './PriceCheckLinks';
import { SoilMixVisualBar } from './SoilMixVisualBar';

interface CalmPlanSheetProps {
  plan: PlanResponseData;
  startMode: StartMode;
  budgetTier: BudgetTier;
  onChangeBudgetTier: (tier: BudgetTier) => void;
  selectedEntries: { plant_id: string; count: number; container_id?: string }[];
  plantsByContainer: Record<string, string[]>;
  catalog: ApiPlant[];
  containers: ApiContainer[];
  potOverrides: Record<PlantId, string>;
  onChangePotSize: (plantId: PlantId, containerId: string) => void;
  unitCosts?: UnitCostOverrides;
  onChangeUnitCosts?: (costs: UnitCostOverrides) => void;
  onResetUnitCosts?: () => void;
  onDownloadPdf: () => void;
  onSendWhatsApp: () => void;
  onSavePlan: () => void;
  isAuthenticated: boolean;
  onOpenChecklist?: () => void;
}

export function CalmPlanSheet({
  plan,
  startMode,
  budgetTier,
  onChangeBudgetTier,
  selectedEntries,
  plantsByContainer,
  catalog,
  containers,
  potOverrides,
  onChangePotSize,
  unitCosts,
  onChangeUnitCosts,
  onResetUnitCosts,
  onDownloadPdf,
  onSendWhatsApp,
  onSavePlan,
  isAuthenticated,
  onOpenChecklist,
}: CalmPlanSheetProps) {
  const { t } = useLang();
  const { formatAmount, formatWhole } = useCurrency();
  const { priceBenchmarks, togglePlant } = usePlanner();
  const [mixHelpOpen, setMixHelpOpen] = useState(false);
  const [potsOpen, setPotsOpen] = useState(false);
  const [verifyPricesOpen, setVerifyPricesOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(true);

  const includeTools = budgetTier !== 'starter';
  const cocopeatExpandedL = Math.round(plan.soil_mix.cocopeat_kg * 12);
  const warningsCount =
    (plan.container_warnings?.length ?? 0) + plan.sunlight_warnings.length;

  return (
    <div className="flex flex-col gap-3.5 pb-6">
      {/* BLOCK 1: Plain Shopping List */}
      <article className="warm-card-tinted rounded-2xl border-t-[3px] border-t-primary p-4 sm:p-5 flex flex-col gap-3.5">
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] text-text-muted">
              What you need · {plan.total_pots} {plan.total_pots === 1 ? 'pot' : 'pots'}
            </span>
            <div className="font-display text-display-lg-mobile md:text-[32px] leading-tight text-text-primary tabular-nums">
              {formatWhole(plan.cost_breakdown.total_inr)}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="px-2.5 py-1 rounded-full bg-surface border border-border font-mono text-[12px] text-text-primary tabular-nums">
              ~{plan.wet_weight_kg} kg wet
            </span>
            {plan.terrace_load && (
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-[11px] tabular-nums border ${
                  plan.terrace_load.safety_level === 'light'
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : plan.terrace_load.safety_level === 'moderate'
                      ? 'bg-status-warning/10 text-status-warning border-status-warning/30'
                      : 'bg-status-error/10 text-status-error border-status-error/30'
                }`}
              >
                ~{plan.terrace_load.total_footprint_sqft} sq ft · {plan.terrace_load.load_kg_per_sqft} kg/sq ft ({plan.terrace_load.safety_level})
              </span>
            )}
          </div>
        </header>

        <div className="rounded-xl bg-surface border border-border p-3">
          <SoilMixVisualBar
            compact
            soilKg={plan.soil_mix.garden_soil_kg}
            cocopeatKg={plan.soil_mix.cocopeat_kg}
            vermicompostKg={plan.soil_mix.vermicompost_kg}
            totalLiters={Math.round(plan.soil_mix.total_volume_liters)}
          />
        </div>

        {/* Clean, Scannable Shopping Items */}
        <ul className="rounded-xl bg-surface border border-border divide-y divide-border">
          {startMode === 'scratch' &&
            plan.containers.map((group) => {
              const assigned = plantsByContainer[group.container_id] ?? [];
              return (
                <li
                  key={group.container_id}
                  className="px-3.5 py-2.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-label text-[14px] text-text-primary tabular-nums">
                      {group.count} × {group.label.en}
                    </div>
                    {assigned.length > 0 && (
                      <div className="font-body text-[12px] text-text-muted">
                        For {assigned.join(', ')}
                      </div>
                    )}
                  </div>
                  <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                    {formatAmount(group.total_price_inr)}
                  </span>
                </li>
              );
            })}

          <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-body text-[14px] text-text-primary">
                Garden soil · <strong className="font-mono">{plan.soil_mix.garden_soil_kg} kg</strong>
              </div>
              <div className="font-body text-[12px] text-text-muted">40% base</div>
            </div>
            <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
              {formatAmount(plan.cost_breakdown.garden_soil_inr)}
            </span>
          </li>

          <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-body text-[14px] text-text-primary">
                Cocopeat (dry) · <strong className="font-mono">{plan.soil_mix.cocopeat_kg} kg</strong>
              </div>
              <div className="font-body text-[12px] text-text-muted">
                30% lightener (swells to ~{cocopeatExpandedL} L)
              </div>
            </div>
            <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
              {formatAmount(plan.cost_breakdown.cocopeat_inr)}
            </span>
          </li>

          <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-body text-[14px] text-text-primary">
                Vermicompost · <strong className="font-mono">{plan.soil_mix.vermicompost_kg} kg</strong>
              </div>
              <div className="font-body text-[12px] text-text-muted">30% slow-release feed</div>
            </div>
            <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
              {formatAmount(plan.cost_breakdown.vermicompost_inr)}
            </span>
          </li>

          <li className="px-3.5 py-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-body text-[14px] text-text-primary">
                Neem cake powder · <strong className="font-mono">{plan.soil_mix.neem_cake_g} g</strong>
              </div>
            </div>
            <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
              {formatAmount(plan.cost_breakdown.neem_cake_inr)}
            </span>
          </li>
        </ul>

        {plan.shopping_list && plan.shopping_list.length > 0 && (
          <div className="rounded-xl bg-surface border border-border p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-[12px] text-text-primary inline-flex items-center gap-1.5">
                <MaterialIcon name="shopping_bag" size={15} className="text-accent-text" />
                <span>Nursery / online pack sizes to buy</span>
              </span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {plan.shopping_list.map((pack) => (
                <li
                  key={pack.item}
                  className="rounded-lg bg-raised border border-border px-2.5 py-2 flex flex-col gap-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[12px] text-text-primary">{pack.item}</span>
                    <span className="font-mono text-[12px] font-semibold text-primary tabular-nums">
                      {pack.packs_to_buy} × {pack.pack_size_label}
                    </span>
                  </div>
                  <span className="font-body text-[11px] text-text-muted">
                    Need {pack.needed_label} · {pack.leftover_note}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {priceBenchmarks.length > 0 && (
          <div className="no-print flex flex-col gap-2">
            <button
              type="button"
              aria-expanded={verifyPricesOpen}
              onClick={() => setVerifyPricesOpen((prev) => !prev)}
              className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-2 font-label text-[12px] text-accent hover:border-accent transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <MaterialIcon name="storefront" size={15} />
                <span>Verify rates &amp; compare vs ready potting mix</span>
              </span>
              <MaterialIcon name={verifyPricesOpen ? 'expand_less' : 'expand_more'} size={17} />
            </button>
            <AnimatePresence initial={false}>
              {verifyPricesOpen && (
                <m.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <PriceVerificationPanel
                    benchmarks={priceBenchmarks}
                    totalInr={plan.cost_breakdown.total_inr}
                    totalVolumeLiters={plan.soil_mix.total_volume_liters}
                  />
                </m.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Single beginner tools toggle instead of 3 confusing budget tiers */}
        <label className="cursor-pointer rounded-xl bg-surface border border-border px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-selected-border transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <input
              type="checkbox"
              checked={includeTools}
              onChange={(e) => onChangeBudgetTier(e.target.checked ? 'balanced' : 'starter')}
              className="w-4 h-4 accent-primary rounded shrink-0"
            />
            <div className="min-w-0">
              <div className="font-label text-[13px] text-text-primary">
                Add starter tools &amp; neem oil
              </div>
              <div className="font-body text-[12px] text-text-muted truncate">
                Hand trowel, 5L watering can &amp; cold-pressed neem oil
              </div>
            </div>
          </div>
          <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
            +{formatAmount(350)}
          </span>
        </label>

        <PlanShareActions
          hasPlan
          onDownloadPdf={onDownloadPdf}
          onSendWhatsApp={onSendWhatsApp}
        />

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={onSavePlan}
            className="flex-1 min-h-[46px] px-4 py-2 rounded-xl bg-accent text-on-accent font-label text-[14px] inline-flex items-center justify-center gap-1.5 hover:bg-accent-hover transition-colors"
          >
            <MaterialIcon name="bookmark" size={17} />
            <span>{isAuthenticated ? t.result.savePlan : t.result.signInToSave}</span>
          </button>
          {onOpenChecklist && (
            <button
              type="button"
              onClick={onOpenChecklist}
              className="min-h-[46px] px-3.5 py-2 rounded-xl bg-surface border border-border font-label text-[13px] text-text-primary inline-flex items-center gap-1.5 hover:border-primary transition-colors"
            >
              <MaterialIcon name="checklist" size={17} className="text-accent-text" />
              <span>Day 1–30</span>
            </button>
          )}
        </div>
      </article>

      {/* BLOCK 2: Conditional Honest Warnings (only rendered if something actually clashes) */}
      {warningsCount > 0 && (
        <div className="flex flex-col gap-2.5">
          {(plan.container_warnings ?? []).map((warning) => (
            <aside
              key={warning.id}
              role="status"
              className="warm-card rounded-xl border border-status-error/50 bg-status-error/10 p-3.5 flex items-start gap-2.5"
            >
              <MaterialIcon name="warning" size={20} className="text-status-error mt-0.5 shrink-0" />
              <p className="font-body text-[13px] text-text-primary text-pretty">
                <strong className="font-label">Pot size check:</strong> {warning.message.en}
              </p>
            </aside>
          ))}
          {plan.sunlight_warnings.map((warning) => (
            <aside
              key={warning.id}
              role="status"
              className="warm-card rounded-xl border border-status-warning/50 bg-status-warning/10 p-3.5 flex items-start gap-2.5"
            >
              <MaterialIcon name="wb_twilight" size={20} className="text-status-warning mt-0.5 shrink-0" />
              <p className="font-body text-[13px] text-text-primary text-pretty">
                <strong className="font-label">Sunlight check:</strong> {warning.message.en}
              </p>
            </aside>
          ))}
        </div>
      )}

      {/* BLOCK 3: Collapsed Proof & Details (Opened only if user wants to verify or customize) */}
      <m.article layout className="warm-elevated rounded-xl p-4 flex flex-col gap-2.5">
        <button
          type="button"
          aria-expanded={mixHelpOpen}
          onClick={() => setMixHelpOpen((prev) => !prev)}
          className="w-full min-h-[38px] flex items-center justify-between gap-2 text-left font-label text-label-md text-text-primary"
        >
          <span className="inline-flex items-center gap-2">
            <MaterialIcon name="verified_user" size={18} className="text-accent-text" />
            <span>How to mix &amp; what to check when buying</span>
          </span>
          <MaterialIcon name={mixHelpOpen ? 'expand_less' : 'expand_more'} size={18} />
        </button>

        <AnimatePresence initial={false}>
          {mixHelpOpen && (
            <m.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="pt-2 border-t border-border flex flex-col gap-3"
            >
              <div className="rounded-lg bg-raised border border-border p-3 font-body text-[13px] text-text-primary">
                <strong className="font-label">Roof wet-load (~{plan.wet_weight_kg} kg):</strong>{' '}
                {plan.terrace_load ? plan.terrace_load.advisory.en : plan.slab_safety_note.en}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                  Buying checks
                </span>
                <ul className="flex flex-col gap-1.5">
                  {plan.buying_specs.map((spec) => (
                    <li
                      key={spec.id}
                      className="rounded-lg bg-raised border border-border p-2.5 font-body text-[13px] text-text-primary"
                    >
                      <strong className="font-label">{spec.title.en}:</strong> {spec.detail.en}
                    </li>
                  ))}
                </ul>
              </div>

              {plan.tips.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                    Terrace tips
                  </span>
                  <ul className="flex flex-col gap-1.5">
                    {plan.tips.map((tip) => (
                      <li
                        key={tip.id}
                        className="rounded-lg bg-raised border border-border p-2.5 font-body text-[13px] text-text-primary"
                      >
                        <strong className="font-label">{tip.title.en}:</strong> {tip.message.en}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {plan.seasonal_guidance && (
                <div className="rounded-lg bg-raised border border-border p-3 flex flex-col gap-1.5">
                  <span className="font-label text-[12px] text-accent-text inline-flex items-center gap-1.5">
                    <MaterialIcon name="thermostat" size={15} />
                    <span>{plan.seasonal_guidance.headline}</span>
                  </span>
                  <p className="font-body text-[12px] text-text-primary">
                    {plan.seasonal_guidance.watering_adjustment}
                  </p>
                  <p className="font-body text-[12px] text-text-muted">
                    {plan.seasonal_guidance.shielding_or_drainage}
                  </p>
                </div>
              )}

              {plan.post_harvest_recharge && (
                <div className="rounded-lg bg-raised border border-border p-3 flex flex-col gap-1.5">
                  <span className="font-label text-[12px] text-primary inline-flex items-center gap-1.5">
                    <MaterialIcon name="recycling" size={15} />
                    <span>{plan.post_harvest_recharge.headline}</span>
                  </span>
                  <ol className="list-decimal list-inside space-y-1 font-body text-[12px] text-text-primary">
                    {plan.post_harvest_recharge.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <p className="font-body text-[11px] text-text-muted">
                    {plan.post_harvest_recharge.reuse_note}
                  </p>
                </div>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </m.article>

      {catalog.length > 0 && containers.length > 0 && (
        <m.article layout className="warm-elevated rounded-xl p-4 flex flex-col gap-2.5">
          <button
            type="button"
            aria-expanded={potsOpen}
            onClick={() => setPotsOpen((prev) => !prev)}
            className="w-full min-h-[38px] flex items-center justify-between gap-2 text-left font-label text-label-md text-text-primary"
          >
            <span className="inline-flex items-center gap-2">
              <MaterialIcon name="potted_plant" size={18} className="text-icon-gold" />
              <span>Change pot sizes (optional)</span>
            </span>
            <MaterialIcon name={potsOpen ? 'expand_less' : 'expand_more'} size={18} />
          </button>

          <AnimatePresence initial={false}>
            {potsOpen && (
              <m.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <PotSizeCustomizerCard
                  entries={selectedEntries}
                  catalog={catalog}
                  containers={containers}
                  potOverrides={potOverrides}
                  onChangePotSize={onChangePotSize}
                />
              </m.div>
            )}
          </AnimatePresence>
        </m.article>
      )}

      {plan.companion_suggestions && plan.companion_suggestions.length > 0 && (
        <m.article layout className="warm-elevated rounded-xl p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-label text-label-md text-text-primary">
              <MaterialIcon name="eco" size={18} className="text-primary" />
              <span>Companion planting &amp; natural pest shield</span>
            </span>
          </div>
          <ul className="flex flex-col gap-2">
            {plan.companion_suggestions.map((comp) => (
              <li
                key={comp.companion_name}
                className="rounded-lg bg-raised border border-border p-2.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-label text-[13px] text-text-primary">
                      {comp.companion_name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-[10px] uppercase tracking-wide ${
                        comp.status === 'already_paired'
                          ? 'bg-primary/15 text-primary'
                          : 'bg-accent/15 text-accent-text'
                      }`}
                    >
                      {comp.status === 'already_paired' ? 'Active pair' : 'Recommended'}
                    </span>
                  </div>
                  <span className="font-body text-[12px] text-text-muted">
                    Pairs with {comp.pairs_with.join(', ')} — {comp.benefit}
                  </span>
                </div>
                {comp.status === 'recommended' && comp.companion_plant_id && (
                  <button
                    type="button"
                    onClick={() => togglePlant(comp.companion_plant_id!)}
                    className="no-print shrink-0 px-2.5 py-1.5 rounded-lg bg-surface border border-border font-label text-[12px] text-accent hover:border-accent transition-colors"
                  >
                    + Add
                  </button>
                )}
              </li>
            ))}
          </ul>
        </m.article>
      )}

      {plan.care_timeline && plan.care_timeline.length > 0 && (
        <m.article layout className="warm-elevated rounded-xl p-4 flex flex-col gap-2.5">
          <button
            type="button"
            aria-expanded={timelineOpen}
            onClick={() => setTimelineOpen((prev) => !prev)}
            className="w-full min-h-[38px] flex items-center justify-between gap-2 text-left font-label text-label-md text-text-primary"
          >
            <span className="inline-flex items-center gap-2">
              <MaterialIcon name="calendar_month" size={18} className="text-accent-text" />
              <span>Week-by-week care &amp; harvest timeline</span>
            </span>
            <MaterialIcon name={timelineOpen ? 'expand_less' : 'expand_more'} size={18} />
          </button>

          <AnimatePresence initial={false}>
            {timelineOpen && (
              <m.ol
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="pt-2 border-t border-border flex flex-col gap-2.5"
              >
                {plan.care_timeline.map((step) => (
                  <li
                    key={step.window}
                    className="rounded-lg bg-raised border border-border p-3 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-primary/15 text-primary font-mono text-[11px] font-semibold">
                        {step.window}
                      </span>
                      <span className="font-label text-[13px] text-text-primary">
                        {step.title}
                      </span>
                    </div>
                    <ul className="list-disc list-inside space-y-0.5 font-body text-[12px] text-text-muted">
                      {step.tasks.map((task) => (
                        <li key={task}>{task}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </m.ol>
            )}
          </AnimatePresence>
        </m.article>
      )}

      <MathBreakdownDrawer
        plan={plan}
        unitCosts={unitCosts}
        onChangeUnitCosts={onChangeUnitCosts}
        onResetUnitCosts={onResetUnitCosts}
      />
    </div>
  );
}
