import { Calculator, CaretDown, CaretUp, CheckSquare, Lightbulb, PottedPlant, Scales, SunHorizon, Tag } from '@phosphor-icons/react';
import { useState } from 'react';
import { useLang } from '../context/LangContext';
import { ApiContainer, ApiPlant, PlanResponseData, PlantId, StartMode } from '../types/garden';

export function PlanBudgetCard({
  plan,
  estimatedSavings,
}: {
  plan: PlanResponseData;
  estimatedSavings: number;
}) {
  const { t } = useLang();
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
    <article className="warm-card-tinted w-full rounded-xl border-t-[3px] border-t-tertiary p-5 flex flex-col items-start gap-3">
      <div className="w-full flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-body text-body-md text-text-muted capitalize">
            {t.result.budgetHeading} ({plan.budget_tier})
          </span>
          <div className="font-display text-display-lg-mobile md:text-display-lg text-text-primary tabular-nums">
            ₹{plan.cost_breakdown.total_inr.toLocaleString('en-IN')}
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-savings-bg text-savings-text font-label text-label-md tabular-nums">
          <Tag size={16} weight="fill" aria-hidden="true" />
          <span>
            {t.result.savingsPrefix}
            {estimatedSavings.toLocaleString('en-IN')} {t.result.savingsSuffix}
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
                ₹{tierItem.total_inr.toLocaleString('en-IN')}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        aria-expanded={isBreakdownOpen}
        onClick={() => setIsBreakdownOpen((prev) => !prev)}
        className="no-print w-full pt-1 flex items-center justify-between font-label text-label-md text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded"
      >
        <span>
          {isBreakdownOpen ? t.result.hideBreakdownToggle : t.result.viewBreakdownToggle}
        </span>
        {isBreakdownOpen ? (
          <CaretUp size={16} weight="bold" aria-hidden="true" />
        ) : (
          <CaretDown size={16} weight="bold" aria-hidden="true" />
        )}
      </button>

      {isBreakdownOpen && (
        <ul className="w-full pt-2 border-t border-border divide-y divide-border">
          {costRows.map((row) => (
            <li key={row.label} className="py-2 flex items-center justify-between gap-4">
              <span className="font-body text-body-md text-text-primary">{row.label}</span>
              <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                ₹{row.amount.toLocaleString('en-IN')}
              </span>
            </li>
          ))}
          <li className="pt-2.5 flex items-center justify-between gap-4 font-label text-label-lg text-text-primary">
            <span>{t.result.costTotal}</span>
            <span className="font-mono tabular-nums">
              ₹{plan.cost_breakdown.total_inr.toLocaleString('en-IN')}
            </span>
          </li>
        </ul>
      )}
    </article>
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
  return (
    <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-title text-title-lg text-text-primary">
          {t.result.soilHeading}
        </h2>
        <span className="font-mono text-mono-md text-text-muted tabular-nums">
          {plan.soil_mix.total_volume_liters} L
        </span>
      </header>

      <div className="flex flex-col gap-2">
        <div
          className="w-full h-3 rounded-full overflow-hidden flex border border-border"
          aria-hidden="true"
        >
          <div className="h-full bg-primary" style={{ width: '40%' }} />
          <div className="h-full bg-tertiary" style={{ width: '30%' }} />
          <div className="h-full bg-secondary" style={{ width: '30%' }} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-body text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
            <span>{t.result.ratioSoilLegend}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary" aria-hidden="true" />
            <span>{t.result.ratioCocopeatLegend}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary" aria-hidden="true" />
            <span>{t.result.ratioCompostLegend}</span>
          </span>
        </div>
      </div>

      <ul className="divide-y divide-border">
        <li className="py-2.5 flex items-center justify-between gap-4">
          <span className="font-body text-body-md text-text-primary">
            {t.result.soilGardenSoil} (40%)
          </span>
          <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
            {plan.soil_mix.garden_soil_kg} {t.result.unitKg}
          </span>
        </li>
        <li className="py-2.5 flex items-center justify-between gap-4">
          <span className="font-body text-body-md text-text-primary">
            {t.result.soilCocopeat} (30%) {t.result.soilCocopeatExpandsPrefix}
            {cocopeatExpandedL} {t.result.soilCocopeatExpandsSuffix}
          </span>
          <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
            {plan.soil_mix.cocopeat_kg} {t.result.unitKg}
          </span>
        </li>
        <li className="py-2.5 flex items-center justify-between gap-4">
          <span className="font-body text-body-md text-text-primary">
            {t.result.soilVermicompost} (30%)
          </span>
          <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
            {plan.soil_mix.vermicompost_kg} {t.result.unitKg}
          </span>
        </li>
        <li className="pt-2.5 flex items-center justify-between gap-4">
          <span className="font-body text-body-md text-text-primary">
            {t.result.soilNeemCake}
          </span>
          <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
            {plan.soil_mix.neem_cake_g} {t.result.unitG}
          </span>
        </li>
      </ul>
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
                  <PottedPlant
                    size={20}
                    weight="duotone"
                    className="text-selected-border shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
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
                  ₹{group.total_price_inr.toLocaleString('en-IN')}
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
        className="w-full min-h-[48px] px-3 py-2.5 rounded-lg bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-label-md inline-flex items-center justify-center transition-colors duration-150 hover:bg-raised active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
      >
        <span>{t.result.downloadPdf}</span>
      </button>

      <button
        type="button"
        disabled={!hasPlan}
        onClick={onSendWhatsApp}
        className="w-full min-h-[48px] px-3 py-2.5 rounded-lg bg-btn-primary-bg text-btn-primary-text font-label text-label-md inline-flex items-center justify-center transition-colors duration-150 hover:bg-btn-primary-hover active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>{t.result.sendWhatsApp}</span>
      </button>
    </section>
  );
}

export function MathBreakdownDrawer({ plan }: { plan: PlanResponseData }) {
  const { t } = useLang();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <article className="warm-elevated w-full rounded-xl p-4 sm:p-5 flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 text-left font-label text-label-md text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded"
      >
        <span className="inline-flex items-center gap-2">
          <Calculator size={18} weight="duotone" className="text-accent-text" aria-hidden="true" />
          <span>{isOpen ? t.result.hideMathToggle : t.result.showMathToggle}</span>
        </span>
        {isOpen ? (
          <CaretUp size={16} weight="bold" aria-hidden="true" />
        ) : (
          <CaretDown size={16} weight="bold" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div className="pt-2 border-t border-border flex flex-col gap-3">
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
        </div>
      )}
    </article>
  );
}

export function WetWeightCard({ plan }: { plan: PlanResponseData }) {
  const { t } = useLang();
  return (
    <article className="warm-card w-full rounded-xl border-l-4 border-l-status-success p-5 flex items-start gap-3">
      <div className="w-10 h-10 rounded-lg bg-raised border border-line flex items-center justify-center shrink-0">
        <Scales size={22} weight="duotone" className="text-status-success" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="font-title text-title-lg text-main">
            {t.result.wetWeightHeading}
          </h2>
          <span className="font-mono text-title-lg text-accent-text tabular-nums">
            ~{plan.wet_weight_kg} {t.result.unitKg}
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
      <header className="flex items-center gap-2">
        <CheckSquare size={20} weight="duotone" className="text-selected-border" aria-hidden="true" />
        <h2 className="font-title text-title-lg text-text-primary">
          {t.result.buyingSpecsHeading}
        </h2>
      </header>
      <ul className="divide-y divide-border">
        {plan.buying_specs.map((spec) => (
          <li key={spec.id} className="py-2.5 first:pt-1 last:pb-0 flex flex-col gap-0.5">
            <span className="font-label text-label-md text-text-primary">
              {spec.title.en}
            </span>
            <span className="font-body text-[14px] text-text-muted text-pretty">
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
        <PottedPlant size={20} weight="duotone" className="text-icon-gold" aria-hidden="true" />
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
      {plan.sunlight_warnings.map((warning) => (
        <aside
          key={warning.id}
          role="status"
          className="warm-card w-full rounded-xl border-l-4 border-l-status-warning p-4 flex items-start gap-2.5"
        >
          <SunHorizon
            size={22}
            weight="duotone"
            className="text-status-warning shrink-0 mt-0.5"
            aria-hidden="true"
          />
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
          <Lightbulb
            size={22}
            weight="duotone"
            className="text-status-warning shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="font-body text-body-md text-main text-pretty">
            <strong className="font-label">{tip.title.en}:</strong> {tip.message.en}
          </p>
        </aside>
      ))}
    </>
  );
}
