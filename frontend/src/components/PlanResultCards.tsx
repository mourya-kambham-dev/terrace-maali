import { AnimatePresence, m } from 'framer-motion';
import { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import {
  ApiContainer,
  ApiPlant,
  PlanResponseData,
  PlantId,
  StartMode,
  UnitCostOverrides,
} from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { PriceCheckInline } from './PriceCheckLinks';

export function PlanBudgetCard({
  plan,
  estimatedSavings,
}: {
  plan: PlanResponseData;
  estimatedSavings: number;
}) {
  const { t } = useLang();
  const { formatAmount, formatWhole } = useCurrency();
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);

  const costRows = [
    ...(plan.mode === 'scratch'
      ? [{ label: t.result.costContainers, amount: plan.cost_breakdown.containers_inr }]
      : []),
    { label: t.result.costGardenSoil, amount: plan.cost_breakdown.garden_soil_inr },
    { label: t.result.costCocopeat, amount: plan.cost_breakdown.cocopeat_inr },
    { label: t.result.costVermicompost, amount: plan.cost_breakdown.vermicompost_inr },
    { label: t.result.costNeemCake, amount: plan.cost_breakdown.neem_cake_inr },
    ...(plan.cost_breakdown.tier_extras_inr > 0
      ? [{ label: t.result.costTierExtras, amount: plan.cost_breakdown.tier_extras_inr }]
      : []),
  ];

  return (
    <m.article
      layout
      transition={{ duration: 0.2 }}
      className="warm-card-tinted w-full rounded-xl border-t-[3px] border-t-tertiary p-5 flex flex-col items-start gap-3"
    >
      <div className="w-full flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-body text-body-md text-text-muted capitalize">
            {t.result.budgetHeading} ({plan.budget_tier})
          </span>
          <div className="font-display text-display-lg-mobile md:text-display-lg text-text-primary tabular-nums">
            {formatWhole(plan.cost_breakdown.total_inr)}
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-savings-bg text-savings-text font-label text-label-md tabular-nums">
          <MaterialIcon name="sell" size={16} filled />
          <span>
            {t.result.savingsPrefix}
            {formatWhole(estimatedSavings)} {t.result.savingsSuffix}
          </span>
        </span>
      </div>

      <div className="w-full pt-2 border-t border-border grid grid-cols-3 gap-2">
        {plan.budget_comparison.map((tierItem) => {
          const isCurrent = tierItem.tier === plan.budget_tier;
          return (
            <div
              key={tierItem.tier}
              className={`rounded-lg p-2.5 border ${isCurrent
                ? 'bg-surface-elevated border-primary'
                : 'bg-bg border-border'
                }`}
            >
              <div className="font-label text-[13px] text-text-muted capitalize">
                {tierItem.tier}
              </div>
              <div className="font-mono text-mono-md text-text-primary tabular-nums">
                {formatWhole(tierItem.total_inr)}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        aria-expanded={isBreakdownOpen}
        onClick={() => setIsBreakdownOpen((prev) => !prev)}
        className="no-print w-full min-h-[40px] pt-1 flex items-center justify-between font-label text-label-md text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded"
      >
        <span>
          {isBreakdownOpen ? t.result.hideBreakdownToggle : t.result.viewBreakdownToggle}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={isBreakdownOpen ? 'up' : 'down'}
            initial={{ opacity: 0, scale: 0.75, filter: 'blur(3px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.75, filter: 'blur(3px)' }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center"
          >
            <MaterialIcon name={isBreakdownOpen ? 'expand_less' : 'expand_more'} size={18} weight={600} />
          </m.span>
        </AnimatePresence>
      </button>

      <AnimatePresence initial={false}>
        {isBreakdownOpen && (
          <m.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="w-full pt-2 border-t border-border divide-y divide-border"
          >
            {costRows.map((row) => (
              <li key={row.label} className="py-2 flex items-center justify-between gap-4">
                <span className="font-body text-body-md text-text-primary">{row.label}</span>
                <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                  {formatAmount(row.amount)}
                </span>
              </li>
            ))}
            <li className="pt-2.5 flex items-center justify-between gap-4 font-label text-label-lg text-text-primary">
              <span>{t.result.costTotal}</span>
              <span className="font-mono tabular-nums">
                {formatWhole(plan.cost_breakdown.total_inr)}
              </span>
            </li>
          </m.ul>
        )}
      </AnimatePresence>
    </m.article>
  );
}

export function SoilMixCard({
  plan,
  cocopeatExpandedL,
}: {
  plan: PlanResponseData;
  cocopeatExpandedL: number;
}) {
  const { t } = useLang();
  const coreMix = [
    {
      label: t.result.soilGardenSoil,
      pct: '40%',
      value: `${plan.soil_mix.garden_soil_kg} ${t.result.unitKg}`,
      dotClass: 'bg-primary',
      sub: null,
    },
    {
      label: t.result.soilCocopeat,
      pct: '30%',
      value: `${plan.soil_mix.cocopeat_kg} ${t.result.unitKg}`,
      dotClass: 'bg-tertiary',
      sub: `${t.result.soilCocopeatExpandsPrefix}${cocopeatExpandedL} ${t.result.soilCocopeatExpandsSuffix}`,
    },
    {
      label: t.result.soilVermicompost,
      pct: '30%',
      value: `${plan.soil_mix.vermicompost_kg} ${t.result.unitKg}`,
      dotClass: 'bg-secondary',
      sub: null,
    },
  ];

  return (
    <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-3.5">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-title text-title-lg text-text-primary">
          {t.result.soilHeading}
        </h2>
        <span className="px-2.5 py-0.5 rounded-full bg-raised border border-border font-mono text-[13px] text-text-primary tabular-nums">
          {plan.soil_mix.total_volume_liters} L
        </span>
      </header>

      <div
        className="w-full h-3 rounded-full overflow-hidden flex border border-border"
        aria-hidden="true"
      >
        <div className="h-full bg-primary" style={{ width: '40%' }} />
        <div className="h-full bg-tertiary" style={{ width: '30%' }} />
        <div className="h-full bg-secondary" style={{ width: '30%' }} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {coreMix.map((part) => (
          <div
            key={part.label}
            className="rounded-lg bg-raised border border-border p-2.5 flex flex-col justify-between gap-1"
          >
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full shrink-0 ${part.dotClass}`} aria-hidden="true" />
              <span className="font-label text-[12px] text-text-muted leading-tight">
                {part.pct}
              </span>
            </div>
            <div className="font-mono text-mono-md font-bold text-text-primary tabular-nums leading-tight">
              {part.value}
            </div>
            <div className="font-body text-[12px] text-text-muted leading-tight">
              {part.label}
            </div>
            {part.sub && (
              <div className="font-body text-[11px] text-text-muted leading-tight opacity-90">
                {part.sub}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-border flex items-center justify-between gap-4">
        <span className="font-body text-body-md text-text-muted">
          {t.result.soilNeemCake}
        </span>
        <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
          {plan.soil_mix.neem_cake_g} {t.result.unitG}
        </span>
      </div>
    </article>
  );
}

export function GrowBagsCard({
  plan,
  startMode,
  plantsByContainer,
}: {
  plan: PlanResponseData;
  startMode: StartMode;
  plantsByContainer: Record<string, string[]>;
}) {
  const { t } = useLang();
  const { formatAmount } = useCurrency();
  return (
    <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-2">
      <header>
        <h2 className="font-title text-title-lg text-text-primary">
          {t.result.bagsHeading}
        </h2>
      </header>

      {startMode === 'existing' ? (
        <p className="font-body text-body-md text-text-muted">
          {t.result.bagsExistingNote}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {plan.containers.map((group) => {
            const assigned = plantsByContainer[group.container_id] ?? [];
            return (
              <li
                key={group.container_id}
                className="py-2.5 first:pt-1 last:pb-0 flex items-start justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <MaterialIcon name="potted_plant" size={20} className="text-selected-border mt-0.5" />
                  <div className="flex flex-col">
                    <span className="font-body text-body-md text-text-primary tabular-nums">
                      {group.count} × {group.label.en}
                    </span>
                    {assigned.length > 0 && (
                      <span className="font-body text-[13px] text-text-muted">
                        {t.result.forPlantsPrefix} {assigned.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
                <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                  {formatAmount(group.total_price_inr)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

export function PlanShareActions({
  hasPlan,
  onDownloadPdf,
  onSendWhatsApp,
}: {
  hasPlan: boolean;
  onDownloadPdf: () => void;
  onSendWhatsApp: () => void;
}) {
  const { t } = useLang();
  return (
    <section
      className="no-print grid grid-cols-2 gap-3 items-stretch"
      aria-label={t.result.shareGroupAriaLabel}
    >
      <button
        type="button"
        disabled={!hasPlan}
        onClick={onDownloadPdf}
        className="w-full min-h-[48px] px-3 py-2.5 rounded-xl bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-raised active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
      >
        <MaterialIcon name="picture_as_pdf" size={18} />
        <span>{t.result.downloadPdf}</span>
      </button>

      <button
        type="button"
        disabled={!hasPlan}
        onClick={onSendWhatsApp}
        className="w-full min-h-[48px] px-3 py-2.5 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-btn-primary-hover active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <MaterialIcon name="chat" size={18} />
        <span>{t.result.sendWhatsApp}</span>
      </button>
    </section>
  );
}

export function MathBreakdownDrawer({
  plan,
  unitCosts,
  onChangeUnitCosts,
  onResetUnitCosts,
}: {
  plan: PlanResponseData;
  unitCosts?: UnitCostOverrides;
  onChangeUnitCosts?: (next: UnitCostOverrides) => void;
  onResetUnitCosts?: () => void;
}) {
  const { t } = useLang();
  const { config, baseRateToDisplay, displayRateToBase } = useCurrency();
  const { priceBenchmarks } = usePlanner();
  const [isOpen, setIsOpen] = useState(false);

  const soilBench = priceBenchmarks.find((b) => b.id === 'garden_soil');
  const cocoBench = priceBenchmarks.find((b) => b.id === 'cocopeat');
  const compostBench = priceBenchmarks.find((b) => b.id === 'vermicompost');

  const assumptions = plan.assumptions;
  const hasCustomRates =
    unitCosts &&
    (unitCosts.garden_soil_inr_per_kg !== undefined ||
      unitCosts.cocopeat_inr_per_kg !== undefined ||
      unitCosts.vermicompost_inr_per_kg !== undefined);

  const handleRateChange = (
    key: 'garden_soil_inr_per_kg' | 'cocopeat_inr_per_kg' | 'vermicompost_inr_per_kg',
    raw: string
  ) => {
    if (!onChangeUnitCosts) return;
    const parsed = Number(raw);
    if (!raw.trim() || !Number.isFinite(parsed) || parsed <= 0) {
      const next = { ...(unitCosts ?? {}) };
      delete next[key];
      onChangeUnitCosts(next);
      return;
    }
    onChangeUnitCosts({
      ...(unitCosts ?? {}),
      [key]: displayRateToBase(parsed),
    });
  };

  return (
    <m.article
      layout
      transition={{ duration: 0.2 }}
      className="warm-elevated w-full rounded-xl p-4 sm:p-5 flex flex-col gap-3"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full min-h-[40px] flex items-center justify-between gap-3 text-left font-label text-label-md text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded"
      >
        <span className="inline-flex items-center gap-2">
          <MaterialIcon name="calculate" size={19} className="text-accent-text" />
          <span>{isOpen ? t.result.hideMathToggle : t.result.showMathToggle}</span>
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={isOpen ? 'math-up' : 'math-down'}
            initial={{ opacity: 0, scale: 0.75, filter: 'blur(3px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.75, filter: 'blur(3px)' }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center"
          >
            <MaterialIcon name={isOpen ? 'expand_less' : 'expand_more'} size={18} weight={600} />
          </m.span>
        </AnimatePresence>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="pt-2 border-t border-border flex flex-col gap-3"
          >
            <p className="font-body text-body-md text-text-primary text-pretty">
              {plan.math_breakdown.explanation.en}
            </p>
            <ul className="divide-y divide-border">
              {plan.math_breakdown.per_bag_volumes.map((item) => (
                <li
                  key={item.container_id}
                  className="py-2 flex items-center justify-between gap-3 font-body text-[14px]"
                >
                  <span className="text-text-muted tabular-nums">
                    {item.count} × {item.label.en} ({item.volume_per_bag_liters} L each)
                  </span>
                  <span className="font-mono text-text-primary tabular-nums shrink-0">
                    {item.total_volume_liters} L
                  </span>
                </li>
              ))}
            </ul>

            {assumptions && (
              <div className="rounded-lg bg-raised border border-border p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                    Verify &amp; Adjust Local Nursery Rates ({config.symbol}/kg)
                  </span>
                  {hasCustomRates && onResetUnitCosts && (
                    <button
                      type="button"
                      onClick={onResetUnitCosts}
                      className="font-label text-[12px] text-accent hover:underline"
                    >
                      Reset defaults
                    </button>
                  )}
                </div>

                {onChangeUnitCosts ? (
                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-body text-[12px] text-text-muted">
                        Soil {config.symbol}/kg
                      </span>
                      <input
                        type="number"
                        min={config.rateMin}
                        step={config.rateStep}
                        max={config.rateMax}
                        value={baseRateToDisplay(
                          unitCosts?.garden_soil_inr_per_kg ??
                            assumptions.garden_soil_inr_per_kg
                        )}
                        onChange={(e) =>
                          handleRateChange('garden_soil_inr_per_kg', e.target.value)
                        }
                        className="w-full min-h-[36px] px-2.5 py-1 rounded-lg bg-surface border border-border font-mono text-[13px] text-text-primary tabular-nums focus:border-accent focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-body text-[12px] text-text-muted">
                        Cocopeat {config.symbol}/kg
                      </span>
                      <input
                        type="number"
                        min={config.rateMin}
                        step={config.rateStep}
                        max={config.rateMax}
                        value={baseRateToDisplay(
                          unitCosts?.cocopeat_inr_per_kg ?? assumptions.cocopeat_inr_per_kg
                        )}
                        onChange={(e) =>
                          handleRateChange('cocopeat_inr_per_kg', e.target.value)
                        }
                        className="w-full min-h-[36px] px-2.5 py-1 rounded-lg bg-surface border border-border font-mono text-[13px] text-text-primary tabular-nums focus:border-accent focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-body text-[12px] text-text-muted">
                        Compost {config.symbol}/kg
                      </span>
                      <input
                        type="number"
                        min={config.rateMin}
                        step={config.rateStep}
                        max={config.rateMax}
                        value={baseRateToDisplay(
                          unitCosts?.vermicompost_inr_per_kg ??
                            assumptions.vermicompost_inr_per_kg
                        )}
                        onChange={(e) =>
                          handleRateChange('vermicompost_inr_per_kg', e.target.value)
                        }
                        className="w-full min-h-[36px] px-2.5 py-1 rounded-lg bg-surface border border-border font-mono text-[13px] text-text-primary tabular-nums focus:border-accent focus:outline-none"
                      />
                    </label>
                  </div>
                ) : (
                  <p className="font-mono text-[12px] text-text-primary tabular-nums">
                    Soil {config.symbol}
                    {baseRateToDisplay(assumptions.garden_soil_inr_per_kg)}/kg · Cocopeat{' '}
                    {config.symbol}
                    {baseRateToDisplay(assumptions.cocopeat_inr_per_kg)}/kg · Vermicompost{' '}
                    {config.symbol}
                    {baseRateToDisplay(assumptions.vermicompost_inr_per_kg)}/kg
                  </p>
                )}

                <div className="pt-2 border-t border-border flex flex-col gap-1.5">
                  <span className="font-label text-[12px] text-text-muted">
                    Verify Material Rates Online
                  </span>
                  <div className="flex flex-col gap-1">
                    {soilBench && (
                      <div className="text-[12px]">
                        <span className="font-label text-text-primary">Garden Soil:</span>
                        <PriceCheckInline benchmark={soilBench} compact />
                      </div>
                    )}
                    {cocoBench && (
                      <div className="text-[12px]">
                        <span className="font-label text-text-primary">Cocopeat Block:</span>
                        <PriceCheckInline benchmark={cocoBench} compact />
                      </div>
                    )}
                    {compostBench && (
                      <div className="text-[12px]">
                        <span className="font-label text-text-primary">Vermicompost:</span>
                        <PriceCheckInline benchmark={compostBench} compact />
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-border flex flex-col gap-1">
                  <span className="font-label text-[12px] text-text-muted">
                    Horticultural Basis &amp; Standards
                  </span>
                  <ul className="flex flex-col gap-1 list-disc list-inside font-body text-[12px] text-text-muted">
                    {assumptions.sources.map((src) => (
                      <li key={src}>{src}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </m.article>
  );
}

export function WetWeightCard({ plan }: { plan: PlanResponseData }) {
  const { t } = useLang();
  return (
    <article className="warm-card w-full rounded-xl border-l-4 border-l-status-success p-5 flex items-start gap-3.5">
      <div className="w-10 h-10 rounded-lg bg-raised border border-line flex items-center justify-center shrink-0">
        <MaterialIcon name="scale" size={22} className="text-status-success" />
      </div>
      <div className="flex-1 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2 className="font-title text-title-lg text-main">
              {t.result.wetWeightHeading}
            </h2>
            <span className="font-mono text-title-lg font-bold text-accent-text tabular-nums">
              ~{plan.wet_weight_kg} {t.result.unitKg}
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[12px]">
            Slab Safe
          </span>
        </div>
        <p className="font-body text-body-md text-text-muted text-pretty">
          {plan.slab_safety_note.en}
        </p>
      </div>
    </article>
  );
}

export function BuyingSpecsCard({ plan }: { plan: PlanResponseData }) {
  const { t } = useLang();
  return (
    <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MaterialIcon name="check_box" size={20} className="text-selected-border" />
          <h2 className="font-title text-title-lg text-text-primary">
            {t.result.buyingSpecsHeading}
          </h2>
        </div>
        <span className="font-label text-[12px] text-text-muted tabular-nums">
          {plan.buying_specs.length} specs
        </span>
      </header>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {plan.buying_specs.map((spec, idx) => (
          <li
            key={spec.id}
            className="rounded-lg bg-raised border border-border p-3 flex flex-col gap-1"
          >
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-surface border border-border font-mono text-[11px] font-bold text-primary inline-flex items-center justify-center shrink-0 tabular-nums">
                {idx + 1}
              </span>
              <span className="font-label text-label-md text-text-primary leading-snug">
                {spec.title.en}
              </span>
            </div>
            <span className="font-body text-[13px] text-text-muted text-pretty pl-7">
              {spec.detail.en}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function PotSizeCustomizerCard({
  entries,
  catalog,
  containers,
  potOverrides,
  onChangePotSize,
}: {
  entries: { plant_id: string; count: number }[];
  catalog: ApiPlant[];
  containers: ApiContainer[];
  potOverrides: Record<PlantId, string>;
  onChangePotSize: (plantId: PlantId, containerId: string) => void;
}) {
  const { t } = useLang();
  if (containers.length === 0 || entries.length === 0) return null;
  const plantMap = new Map(catalog.map((p) => [p.id, p]));

  return (
    <article className="warm-elevated w-full rounded-xl p-5 flex flex-col gap-3">
      <header className="flex items-center gap-2">
        <MaterialIcon name="potted_plant" size={20} className="text-icon-gold" />
        <h2 className="font-title text-title-lg text-text-primary">
          {t.result.customizePotSizesHeading}
        </h2>
      </header>
      <ul className="divide-y divide-border">
        {entries.map((entry) => {
          const plant = plantMap.get(entry.plant_id);
          const currentCid =
            potOverrides[entry.plant_id] || plant?.recommended_container_id || '12x12';
          const displayName = plant?.name.en ?? entry.plant_id.replace(/_/g, ' ');
          return (
            <li
              key={entry.plant_id}
              className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
            >
              <span className="font-body text-body-md text-text-primary tabular-nums">
                {displayName} × {entry.count}
              </span>
              <select
                aria-label={`${t.result.potSizeLabel} ${displayName}`}
                value={currentCid}
                onChange={(e) => onChangePotSize(entry.plant_id, e.target.value)}
                className="no-print min-h-[38px] px-3 py-1 rounded-lg bg-surface border border-border font-mono text-[14px] text-text-primary focus:border-accent focus:outline-none"
              >
                {containers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id.replace('x', '×')} ({c.volume_liters} L)
                  </option>
                ))}
              </select>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export function PlanResultSkeleton() {
  const { t } = useLang();
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label={t.result.loadingLabel}>
      <div className="warm-card rounded-xl h-44 p-5 flex flex-col justify-between animate-pulse">
        <div className="h-4 w-40 rounded bg-border" />
        <div className="h-9 w-32 rounded bg-border" />
        <div className="grid grid-cols-3 gap-2">
          <div className="h-12 rounded-lg bg-surface-elevated border border-border" />
          <div className="h-12 rounded-lg bg-surface-elevated border border-border" />
          <div className="h-12 rounded-lg bg-surface-elevated border border-border" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="warm-card rounded-xl h-52 animate-pulse" />
        <div className="warm-card rounded-xl h-52 animate-pulse" />
      </div>
    </div>
  );
}

export function PlanWarningsAndTips({ plan }: { plan: PlanResponseData }) {
  const { t } = useLang();
  return (
    <>
      {(plan.container_warnings ?? []).map((warning) => (
        <aside
          key={warning.id}
          role="status"
          className="warm-card w-full rounded-xl border-l-4 border-l-status-error p-4 flex items-start gap-2.5"
        >
          <MaterialIcon name="warning" size={22} className="text-status-error mt-0.5" />
          <p className="font-body text-body-md text-main text-pretty">
            <strong className="font-label">Pot Size Check:</strong> {warning.message.en}
          </p>
        </aside>
      ))}
      {plan.sunlight_warnings.map((warning) => (
        <aside
          key={warning.id}
          role="status"
          className="warm-card w-full rounded-xl border-l-4 border-l-status-warning p-4 flex items-start gap-2.5"
        >
          <MaterialIcon name="wb_twilight" size={22} className="text-status-warning mt-0.5" />
          <p className="font-body text-body-md text-main text-pretty">
            <strong className="font-label">{t.result.sunlightPushbackLabel}</strong>{' '}
            {warning.message.en}
          </p>
        </aside>
      ))}
      {plan.tips.map((tip) => (
        <aside
          key={tip.id}
          className="warm-card w-full rounded-xl border-l-4 border-l-status-warning p-4 flex items-start gap-2.5"
          aria-label={tip.title.en}
        >
          <MaterialIcon name="lightbulb" size={22} className="text-status-warning mt-0.5" />
          <p className="font-body text-body-md text-main text-pretty">
            <strong className="font-label">{tip.title.en}:</strong> {tip.message.en}
          </p>
        </aside>
      ))}
    </>
  );
}
