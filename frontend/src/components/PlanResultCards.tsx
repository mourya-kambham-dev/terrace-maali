import { useLang } from '../context/LangContext';
import { PlanResponseData, StartMode } from '../types/garden';

export function PlanBudgetCard({
  plan,
  estimatedSavings,
}: {
  plan: PlanResponseData;
  estimatedSavings: number;
}) {
  const { t } = useLang();
  return (
    <article className="warm-card w-full rounded-xl border-t-4 border-t-secondary p-5 flex flex-col items-start gap-2.5">
      <span className="font-body text-body-md text-text-muted">
        {t.result.budgetHeading} ({plan.budget_tier})
      </span>
      <div className="font-display text-display-lg-mobile md:text-display-lg text-text-primary tabular-nums">
        ₹{plan.cost_breakdown.total_inr.toLocaleString('en-IN')}
      </div>
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-savings-bg text-savings-text font-label text-label-md tabular-nums">
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          savings
        </span>
        <span>
          {t.result.savingsPrefix}
          {estimatedSavings.toLocaleString('en-IN')} {t.result.savingsSuffix}
        </span>
      </span>

      <div className="w-full pt-2 mt-1 border-t border-border grid grid-cols-3 gap-2">
        {plan.budget_comparison.map((tierItem) => {
          const isCurrent = tierItem.tier === plan.budget_tier;
          return (
            <div
              key={tierItem.tier}
              className={`rounded-lg p-2.5 border ${
                isCurrent
                  ? 'bg-surface-elevated border-primary'
                  : 'bg-bg border-border'
              }`}
            >
              <div className="font-label text-label-md text-text-muted capitalize">
                {tierItem.tier}
              </div>
              <div className="font-mono text-mono-md text-text-primary tabular-nums">
                ₹{tierItem.total_inr.toLocaleString('en-IN')}
              </div>
            </div>
          );
        })}
      </div>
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
    <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-2">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-title text-title-lg text-text-primary">
          {t.result.soilHeading}
        </h2>
        <span className="font-mono text-mono-md text-text-muted tabular-nums">
          {plan.soil_mix.total_volume_liters} L
        </span>
      </header>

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
}: {
  plan: PlanResponseData;
  startMode: StartMode;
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
          {plan.containers.map((group) => (
            <li
              key={group.container_id}
              className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-primary text-[20px] shrink-0"
                  aria-hidden="true"
                >
                  potted_plant
                </span>
                <span className="font-body text-body-md text-text-primary tabular-nums">
                  {group.count} × {group.label.en}
                </span>
              </div>
              <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                ₹{group.total_price_inr.toLocaleString('en-IN')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function CostBreakdownCard({ plan }: { plan: PlanResponseData }) {
  const { t } = useLang();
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
    <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-2">
      <header>
        <h2 className="font-title text-title-lg text-text-primary">
          {t.result.costBreakdownHeading}
        </h2>
      </header>

      <ul className="divide-y divide-border">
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
    </article>
  );
}

