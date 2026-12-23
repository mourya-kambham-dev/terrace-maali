import { m } from 'framer-motion';
import { useMemo, useState } from 'react';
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
  SunlightBand,
  UnitCostOverrides,
} from '../types/garden';
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { ArrowRevealButton, SlideTextButton } from './motion';
import { PriceVerificationPanel } from './PriceCheckLinks';
import {
  SmoothDisclosure,
  TactileCheckRow,
} from './ShoppingListPrimitives';
import { SoilMixVisualBar } from './SoilMixVisualBar';
import { ProgressRing } from './ui';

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
  onOpenGrid?: () => void;
  onOpenPicker?: () => void;
}

const SUNLIGHT_OPTIONS: { id: SunlightBand; label: string }[] = [
  { id: 'full', label: 'Full Sun (6+ hrs)' },
  { id: 'partial', label: 'Partial (3–5 hrs)' },
  { id: 'shade', label: 'Shade (<3 hrs)' },
];

export function CalmPlanSheet({
  plan,
  startMode,
  budgetTier,
  onChangeBudgetTier,
  selectedEntries,
  plantsByContainer,
  catalog,
  onDownloadPdf,
  onSendWhatsApp,
  onSavePlan,
  onOpenChecklist,
  onOpenGrid,
  onOpenPicker,
}: CalmPlanSheetProps) {
  const { t } = useLang();
  const { currency, formatAmount } = useCurrency();
  const {
    sunlightBand,
    setStartMode,
    setSunlightBand,
    changeQuantity,
    priceBenchmarks,
  } = usePlanner();

  const [verifyPricesOpen, setVerifyPricesOpen] = useState(false);
  const [hideBought, setHideBought] = useState(false);
  const [boughtItems, setBoughtItems] = useState<Record<string, boolean>>({});

  const includeTools = budgetTier !== 'starter';
  const warningsCount =
    (plan.container_warnings?.length ?? 0) + plan.sunlight_warnings.length;

  const plantLookup = useMemo(
    () => new Map(catalog.map((p) => [p.id, p])),
    [catalog]
  );

  const containerItems = useMemo(
    () => (startMode === 'scratch' ? plan.containers : []),
    [startMode, plan.containers]
  );

  const packItems = useMemo(() => plan.shopping_list ?? [], [plan.shopping_list]);

  const allItemKeys = useMemo(() => {
    const keys: string[] = [];
    for (const g of containerItems) keys.push(`bag-${g.container_id}`);
    for (const p of packItems) keys.push(`pack-${p.item}`);
    return keys;
  }, [containerItems, packItems]);

  const totalCheckable = allItemKeys.length;
  const boughtCount = allItemKeys.filter((k) => Boolean(boughtItems[k])).length;
  const packedPercent =
    totalCheckable > 0 ? Math.round((boughtCount / totalCheckable) * 100) : 0;

  const visibleContainers = useMemo(() => {
    const filtered = hideBought
      ? containerItems.filter((g) => !boughtItems[`bag-${g.container_id}`])
      : containerItems;
    return [...filtered].sort((a, b) => {
      const aChecked = boughtItems[`bag-${a.container_id}`] ? 1 : 0;
      const bChecked = boughtItems[`bag-${b.container_id}`] ? 1 : 0;
      return aChecked - bChecked;
    });
  }, [containerItems, boughtItems, hideBought]);

  const visiblePacks = useMemo(() => {
    const filtered = hideBought
      ? packItems.filter((p) => !boughtItems[`pack-${p.item}`])
      : packItems;
    return [...filtered].sort((a, b) => {
      const aChecked = boughtItems[`pack-${a.item}`] ? 1 : 0;
      const bChecked = boughtItems[`pack-${b.item}`] ? 1 : 0;
      return aChecked - bChecked;
    });
  }, [packItems, boughtItems, hideBought]);

  const toggleItem = (key: string) => {
    setBoughtItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const soilMixInr =
    plan.cost_breakdown.garden_soil_inr +
    plan.cost_breakdown.cocopeat_inr +
    plan.cost_breakdown.vermicompost_inr +
    plan.cost_breakdown.neem_cake_inr;

  const sunSummary =
    sunlightBand === 'full'
      ? 'full-sun'
      : sunlightBand === 'partial'
        ? 'partial-sun'
        : 'shade';

  const reactiveSummary =
    warningsCount > 0
      ? `${plan.total_pots}-pot ${sunSummary} setup · ${warningsCount} ${warningsCount === 1 ? 'adjustment' : 'adjustments'} flagged below.`
      : `${plan.total_pots}-pot ${sunSummary} setup · ~${plan.wet_weight_kg} kg wet load fits standard RCC slabs.`;

  return (
    <div className="flex flex-col gap-10 pb-10">
      {/* ===================================================================
          1. COMPACT HORIZONTAL CONTROL STRIP + ANNNIMATE 3-COLUMN STAT PILL
      =================================================================== */}
      <section aria-label="Terrace controls and live summary" className="flex flex-col gap-6">
        {/* Horizontal Pill Controls */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-border">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mode Segmented Pill */}
            <div
              role="group"
              aria-label="Pots or soil only"
              className="inline-flex p-1 rounded-full bg-raised border border-border"
            >
              {(
                [
                  { id: 'scratch', label: 'Need grow bags' },
                  { id: 'existing', label: 'Have pots' },
                ] as const
              ).map((opt) => {
                const active = startMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStartMode(opt.id)}
                    className={`relative h-8 px-3.5 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      active ? 'text-btn-primary-text' : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {active && (
                      <m.span
                        layoutId="osmo-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-btn-primary-bg"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sunlight Segmented Pill */}
            <div
              role="group"
              aria-label="Daily sunlight hours"
              className="inline-flex p-1 rounded-full bg-raised border border-border"
            >
              {SUNLIGHT_OPTIONS.map((opt) => {
                const active = sunlightBand === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSunlightBand(opt.id)}
                    className={`relative h-8 px-3 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      active ? 'text-on-secondary' : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {active && (
                      <m.span
                        layoutId="osmo-sun-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-secondary"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tools Toggle Pill */}
            <button
              type="button"
              aria-pressed={includeTools}
              onClick={() => onChangeBudgetTier(includeTools ? 'starter' : 'balanced')}
              className={`h-10 px-4 rounded-full border font-label text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                includeTools
                  ? 'bg-secondary text-on-secondary border-secondary'
                  : 'bg-surface text-text-primary border-border hover:border-primary'
              }`}
            >
              <MaterialIcon name={includeTools ? 'check' : 'add'} size={15} />
              <span>Tools &amp; neem (+{formatAmount(350)})</span>
            </button>
          </div>

          {onOpenPicker && (
            <button
              type="button"
              onClick={onOpenPicker}
              className="h-10 px-4 rounded-full bg-surface border border-border hover:border-primary font-label text-[12.5px] font-semibold text-text-primary inline-flex items-center gap-1.5 transition-colors"
            >
              <MaterialIcon name="potted_plant" size={16} className="text-primary" />
              <span>Add / swap plants</span>
            </button>
          )}
        </div>

        {/* Annnimate-style 3-Column Stat Pill Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-2">
          {/* Left 4 cols: Step index + inline plant chips */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-widest text-text-muted">
              Plan 01 / {selectedEntries.length} {selectedEntries.length === 1 ? 'Crop' : 'Crops'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedEntries.map((entry) => {
                const plant = plantLookup.get(entry.plant_id);
                return (
                  <div
                    key={entry.plant_id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-border pl-3 pr-1.5 py-1"
                  >
                    <span className="font-label text-[12px] font-medium text-text-primary">
                      {plant?.name.en ?? entry.plant_id}
                    </span>
                    <button
                      type="button"
                      aria-label={`Decrease ${plant?.name.en ?? entry.plant_id}`}
                      onClick={() => changeQuantity(entry.plant_id, -1)}
                      className="w-5 h-5 rounded-full bg-raised hover:bg-primary hover:text-on-primary text-text-primary inline-flex items-center justify-center transition-colors"
                    >
                      <MaterialIcon name="remove" size={13} />
                    </button>
                    <span className="font-mono text-[11.5px] font-bold text-text-primary tabular-nums min-w-[14px] text-center">
                      {entry.count}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${plant?.name.en ?? entry.plant_id}`}
                      onClick={() => changeQuantity(entry.plant_id, 1)}
                      className="w-5 h-5 rounded-full bg-raised hover:bg-primary hover:text-on-primary text-text-primary inline-flex items-center justify-center transition-colors"
                    >
                      <MaterialIcon name="add" size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center 4 cols: The Stat Pill */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="inline-flex flex-col items-center justify-center px-8 py-5 rounded-full bg-surface border border-border text-center min-w-[240px]">
              <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                Estimated Starter Setup
              </span>
              <div className="font-display text-[40px] sm:text-[48px] leading-none font-extrabold text-text-primary tabular-nums mt-1">
                <AnimatedNumber
                  value={plan.cost_breakdown.total_inr}
                  currencyCode={currency}
                />
              </div>
            </div>
          </div>

          {/* Right 4 cols: Wet roof load + 1-line reactive explanation */}
          <div className="lg:col-span-4 flex flex-col lg:items-end lg:text-right gap-1.5">
            <div className="inline-flex items-baseline gap-2">
              <span className="font-mono text-[22px] font-bold text-secondary tabular-nums">
                ~<AnimatedNumber value={plan.wet_weight_kg} /> kg
              </span>
              <span className="font-label text-[12px] text-text-muted">wet roof load</span>
            </div>
            <p aria-live="polite" className="font-body text-[13.5px] text-text-muted max-w-xs leading-snug">
              {reactiveSummary}
            </p>
          </div>
        </div>
      </section>

      {/* Warnings (only if present) */}
      {warningsCount > 0 && (
        <div className="flex flex-col gap-2">
          {(plan.container_warnings ?? []).map((warning) => (
            <div
              key={warning.id}
              role="status"
              className="rounded-xl border border-status-error/40 bg-status-error/10 p-3.5 flex items-start gap-2.5"
            >
              <MaterialIcon name="warning" size={16} className="text-status-error mt-0.5 shrink-0" />
              <p className="font-body text-[13px] text-text-primary leading-snug">
                {warning.message.en}
              </p>
            </div>
          ))}
          {plan.sunlight_warnings.map((warning) => (
            <div
              key={warning.id}
              role="status"
              className="rounded-xl border border-status-warning/40 bg-status-warning/10 p-3.5 flex items-start gap-2.5"
            >
              <MaterialIcon name="wb_twilight" size={16} className="text-status-warning mt-0.5 shrink-0" />
              <p className="font-body text-[13px] text-text-primary leading-snug">
                {warning.message.en}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================
          2. OSMO-STYLE VERTICAL STEP-BY-STEP TIMELINE RAIL
      =================================================================== */}
      <div className="relative pl-7 sm:pl-10 flex flex-col gap-10">
        {/* Continuous vertical olive-forest rail */}
        <div
          aria-hidden="true"
          className="absolute left-2.5 sm:left-3.5 top-2 bottom-2 w-[1.5px] bg-secondary/35"
        />

        {/* STEP 01: Soil Mix & Cost Breakdown */}
        <section aria-label="Soil mix and cost split" className="relative flex flex-col gap-4">
          <span
            aria-hidden="true"
            className="absolute -left-[25px] sm:-left-[33px] top-1 w-4 h-4 rounded-full bg-secondary ring-4 ring-secondary/20"
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-text-primary">
                1. Light 40-30-30 Soil Mix &amp; Cost Split
              </h2>
              <p className="font-body text-[13.5px] text-text-muted">
                Blended with cocopeat and vermicompost so your roof stays light and roots drain fast.
              </p>
            </div>
            <span className="font-mono text-[12px] font-semibold text-secondary tabular-nums">
              {Math.round(plan.soil_mix.total_volume_liters)} L total mix
            </span>
          </div>

          <div className="rounded-xl bg-surface border border-border p-5 flex flex-col gap-4">
            <SoilMixVisualBar
              soilKg={plan.soil_mix.garden_soil_kg}
              cocopeatKg={plan.soil_mix.cocopeat_kg}
              vermicompostKg={plan.soil_mix.vermicompost_kg}
              totalLiters={Math.round(plan.soil_mix.total_volume_liters)}
            />

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border text-[13px]">
              {startMode === 'scratch' && (
                <div className="flex items-center justify-between sm:block rounded-lg bg-raised/70 px-3.5 py-2.5">
                  <dt className="font-label text-[11.5px] text-text-muted">
                    Grow bags ({plan.total_pots})
                  </dt>
                  <dd className="font-mono font-bold text-text-primary tabular-nums sm:mt-0.5">
                    {formatAmount(plan.cost_breakdown.containers_inr)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between sm:block rounded-lg bg-raised/70 px-3.5 py-2.5">
                <dt className="font-label text-[11.5px] text-text-muted">
                  Soil &amp; amendments
                </dt>
                <dd className="font-mono font-bold text-text-primary tabular-nums sm:mt-0.5">
                  {formatAmount(soilMixInr)}
                </dd>
              </div>
              <div className="flex items-center justify-between sm:block rounded-lg bg-raised/70 px-3.5 py-2.5">
                <dt className="font-label text-[11.5px] text-text-muted">
                  Tools &amp; care
                </dt>
                <dd className="font-mono font-bold text-text-primary tabular-nums sm:mt-0.5">
                  {plan.cost_breakdown.tier_extras_inr > 0
                    ? formatAmount(plan.cost_breakdown.tier_extras_inr)
                    : 'Not added'}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* STEP 02: Single-Column Nursery Shopping List */}
        <section aria-label="Nursery shopping list" className="relative flex flex-col gap-4">
          <span
            aria-hidden="true"
            className="absolute -left-[25px] sm:-left-[33px] top-1 w-4 h-4 rounded-full bg-surface border-2 border-secondary"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {totalCheckable > 0 && (
                <ProgressRing percent={packedPercent} size={38}>
                  <span className="font-mono text-[10px] font-bold text-text-primary tabular-nums">
                    {boughtCount}/{totalCheckable}
                  </span>
                </ProgressRing>
              )}
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  2. Nursery Shopping List
                </h2>
                <p className="font-body text-[13px] text-text-muted">
                  {boughtCount === totalCheckable && totalCheckable > 0
                    ? 'All items packed and ready for Day 1.'
                    : 'Tick off items as you pick them up from the nursery.'}
                </p>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2">
              {boughtCount > 0 && (
                <button
                  type="button"
                  aria-pressed={hideBought}
                  onClick={() => setHideBought((prev) => !prev)}
                  className={`h-8 px-3 rounded-full border font-label text-[12px] inline-flex items-center gap-1.5 transition-colors ${
                    hideBought
                      ? 'bg-secondary text-on-secondary border-secondary'
                      : 'bg-surface border-border hover:border-primary text-text-primary'
                  }`}
                >
                  <MaterialIcon name={hideBought ? 'visibility' : 'visibility_off'} size={14} />
                  <span>{hideBought ? `Show bought (${boughtCount})` : 'Hide bought'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {containerItems.length > 0 && visibleContainers.length > 0 && (
              <ul className="divide-y divide-border border border-border rounded-xl bg-surface overflow-hidden">
                {visibleContainers.map((group) => {
                  const key = `bag-${group.container_id}`;
                  const assigned = plantsByContainer[group.container_id] || [];
                  const checked = Boolean(boughtItems[key]);
                  return (
                    <li key={key}>
                      <TactileCheckRow
                        checked={checked}
                        onToggle={() => toggleItem(key)}
                        title={
                          <span className="tabular-nums">
                            {group.count} × {group.label.en}
                          </span>
                        }
                        subtitle={
                          assigned.length > 0 ? `For ${assigned.join(', ')}` : undefined
                        }
                        trailing={
                          <span className="font-mono text-[13px] text-text-primary tabular-nums">
                            {formatAmount(group.total_price_inr)}
                          </span>
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            )}

            {packItems.length > 0 && visiblePacks.length > 0 && (
              <ul className="divide-y divide-border border border-border rounded-xl bg-surface overflow-hidden">
                {visiblePacks.map((pack) => {
                  const key = `pack-${pack.item}`;
                  const checked = Boolean(boughtItems[key]);
                  return (
                    <li key={key}>
                      <TactileCheckRow
                        checked={checked}
                        onToggle={() => toggleItem(key)}
                        title={
                          <>
                            {pack.item} ·{' '}
                            <strong className="font-mono tabular-nums">
                              {pack.packs_to_buy} × {pack.pack_size_label}
                            </strong>
                          </>
                        }
                        subtitle={`Need ${pack.needed_label} · ${pack.leftover_note}`}
                      />
                    </li>
                  );
                })}
              </ul>
            )}

            {priceBenchmarks.length > 0 && (
              <div className="no-print flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={verifyPricesOpen}
                  onClick={() => setVerifyPricesOpen((prev) => !prev)}
                  className="w-full h-9 px-4 rounded-xl bg-surface border border-border flex items-center justify-between gap-2 font-label text-[12px] text-secondary hover:border-secondary transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <MaterialIcon name="storefront" size={15} />
                    <span>Verify live nursery rates</span>
                  </span>
                  <MaterialIcon name={verifyPricesOpen ? 'expand_less' : 'expand_more'} size={17} />
                </button>
                <SmoothDisclosure open={verifyPricesOpen}>
                  <PriceVerificationPanel
                    benchmarks={priceBenchmarks}
                    totalInr={plan.cost_breakdown.total_inr}
                    totalVolumeLiters={plan.soil_mix.total_volume_liters}
                  />
                </SmoothDisclosure>
              </div>
            )}
          </div>
        </section>

        {/* STEP 03: Twohands-style Clean Action Footer (No Button Clutter) */}
        <section aria-label="Next steps" className="no-print relative">
          <span
            aria-hidden="true"
            className="absolute -left-[25px] sm:-left-[33px] top-6 w-4 h-4 rounded-full bg-surface border-2 border-secondary"
          />
          <div className="rounded-xl bg-[#0E322F] text-[#FAE4B5] p-6 sm:p-7 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h2 className="font-display text-[22px] sm:text-[26px] font-bold leading-tight">
                  Ready to map your terrace?
                </h2>
                <p className="font-body text-[13.5px] text-[#A7D2CE] mt-1">
                  Auto-place your {plan.total_pots} pots for sunlight, wall shade, and drain clearance.
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="font-mono text-[18px] font-bold text-[#FFDC80] tabular-nums">
                  {formatAmount(plan.cost_breakdown.total_inr)}
                </div>
                <div className="font-label text-[11.5px] text-[#A7D2CE]">
                  ~{plan.wet_weight_kg} kg wet load
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {onOpenGrid && (
                <ArrowRevealButton
                  onClick={onOpenGrid}
                  pillClassName="bg-[#FAE4B5] text-[#0E322F]"
                  circleClassName="bg-[#FAE4B5] text-[#0E322F]"
                >
                  Terrace Layout
                </ArrowRevealButton>
              )}
              {onOpenChecklist && (
                <SlideTextButton
                  variant="ghost"
                  onClick={onOpenChecklist}
                  className="h-12 px-5 border border-[#FAE4B5]/30 text-[#FAE4B5] hover:border-[#FAE4B5]/60"
                >
                  Open Setup Guide
                </SlideTextButton>
              )}
            </div>

            {/* Single Micro-Metadata Footer Row */}
            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-label text-[#A7D2CE]">
              <button
                type="button"
                onClick={onSavePlan}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <MaterialIcon name="bookmark" size={14} />
                <span>{t.result.savePlan}</span>
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onSendWhatsApp}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <MaterialIcon name="chat" size={14} />
                <span>Share on WhatsApp</span>
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onDownloadPdf}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <MaterialIcon name="picture_as_pdf" size={14} />
                <span>Print PDF</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
