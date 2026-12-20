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
  UnitCostOverrides,
} from '../types/garden';
import { formatCurrencyWhole } from '../utils/currency';
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { PotSizeCustomizerCard } from './PlanResultCards';
import { PriceVerificationPanel } from './PriceCheckLinks';
import {
  BorderTrailAccent,
  PillToggle,
  SmoothDisclosure,
  TactileCheckRow,
} from './ShoppingListPrimitives';
import { SoilMixVisualBar } from './SoilMixVisualBar';
import { Button, ProgressRing } from './ui';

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
  onDownloadPdf,
  onSendWhatsApp,
  onSavePlan,
  onOpenChecklist,
  onOpenGrid,
}: CalmPlanSheetProps) {
  const { t } = useLang();
  const { currency, formatAmount } = useCurrency();
  const { priceBenchmarks } = usePlanner();
  const [potsOpen, setPotsOpen] = useState(false);
  const [verifyPricesOpen, setVerifyPricesOpen] = useState(false);
  const [hideBought, setHideBought] = useState(false);
  const [boughtItems, setBoughtItems] = useState<Record<string, boolean>>({});

  const includeTools = budgetTier !== 'starter';
  const warningsCount =
    (plan.container_warnings?.length ?? 0) + plan.sunlight_warnings.length;

  const containerItems = useMemo(
    () => (startMode === 'scratch' ? plan.containers : []),
    [startMode, plan.containers]
  );

  const packItems = useMemo(() => plan.shopping_list ?? [], [plan.shopping_list]);

  // Track packed progress across all checkable rows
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

  // Sort unchecked items first, checked items to bottom; optionally hide checked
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pb-6">
      {/* HERO (Left 8 cols): Tactile Grouped Shopping List */}
      <article className="lg:col-span-8 warm-card rounded-2xl p-4 sm:p-6 flex flex-col gap-4">
        {/* Header with live Packed Progress Ring + Filter/Pot Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {totalCheckable > 0 && (
              <ProgressRing percent={packedPercent} size={40}>
                <span className="font-mono text-[10.5px] font-bold text-text-primary tabular-nums">
                  {boughtCount}/{totalCheckable}
                </span>
              </ProgressRing>
            )}
            <div>
              <h2 className="font-headline text-title-md text-text-primary">
                Shopping List
              </h2>
              <span className="font-label text-[12px] text-text-muted">
                {boughtCount === totalCheckable && totalCheckable > 0
                  ? 'All items packed · ready for terrace setup'
                  : `Tick off items as you buy · ${plan.total_pots} ${plan.total_pots === 1 ? 'pot' : 'pots'}`}
              </span>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {boughtCount > 0 && (
              <button
                type="button"
                aria-pressed={hideBought}
                onClick={() => setHideBought((prev) => !prev)}
                className={`min-h-[34px] px-3 py-1 rounded-full border font-label text-[12px] inline-flex items-center gap-1.5 transition-colors ${
                  hideBought
                    ? 'bg-secondary/12 border-secondary/40 text-secondary'
                    : 'bg-surface border-border hover:border-primary text-text-primary'
                }`}
              >
                <MaterialIcon
                  name={hideBought ? 'visibility' : 'visibility_off'}
                  size={14}
                />
                <span>{hideBought ? `Show bought (${boughtCount})` : 'Hide bought'}</span>
              </button>
            )}

            {catalog.length > 0 && containers.length > 0 && (
              <button
                type="button"
                aria-expanded={potsOpen}
                onClick={() => setPotsOpen((prev) => !prev)}
                className="min-h-[34px] px-3 py-1 rounded-full bg-raised border border-border hover:border-primary font-label text-[12px] text-text-primary inline-flex items-center gap-1.5 transition-colors"
              >
                <MaterialIcon name="potted_plant" size={14} className="text-icon-gold" />
                <span>{potsOpen ? 'Hide pot sizes' : 'Change pot sizes'}</span>
              </button>
            )}
          </div>
        </div>

        <SmoothDisclosure open={potsOpen}>
          <PotSizeCustomizerCard
            entries={selectedEntries}
            catalog={catalog}
            containers={containers}
            potOverrides={potOverrides}
            onChangePotSize={onChangePotSize}
          />
        </SmoothDisclosure>

        {/* Category 1: Pots & Grow Bags */}
        {containerItems.length > 0 && (
          <section className="flex flex-col gap-1.5" aria-label="Pots and grow bags">
            <div className="flex items-center justify-between px-1">
              <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                Pots &amp; Grow Bags
              </span>
              <span className="font-mono text-[11px] text-text-muted tabular-nums">
                {containerItems.length} {containerItems.length === 1 ? 'size' : 'sizes'}
              </span>
            </div>

            {visibleContainers.length > 0 ? (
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
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-surface/60 px-3.5 py-2.5 font-body text-[12.5px] text-text-muted">
                All pots &amp; grow bags ticked off.
              </div>
            )}
          </section>
        )}

        {/* Category 2: Soil & Amendments */}
        <section className="flex flex-col gap-1.5" aria-label="Soil and amendments">
          <div className="flex items-center justify-between px-1">
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Soil &amp; Amendments
            </span>
            <span className="font-mono text-[11px] text-text-muted tabular-nums">
              {Math.round(plan.soil_mix.total_volume_liters)} L total mix
            </span>
          </div>

          {packItems.length > 0 ? (
            visiblePacks.length > 0 ? (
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
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-surface/60 px-3.5 py-2.5 font-body text-[12.5px] text-text-muted">
                All soil &amp; amendments ticked off.
              </div>
            )
          ) : (
            <div className="rounded-xl border border-border bg-surface px-3.5 py-2.5 font-body text-[13px] text-text-muted">
              {plan.soil_mix.garden_soil_kg} kg soil · {plan.soil_mix.cocopeat_kg} kg cocopeat ·{' '}
              {plan.soil_mix.vermicompost_kg} kg compost · {plan.soil_mix.neem_cake_g} g neem cake
            </div>
          )}
        </section>

        {/* Category 3: Tools & Care (Physical Pill Toggle) */}
        <section className="flex flex-col gap-1.5" aria-label="Tools and care">
          <div className="flex items-center justify-between px-1">
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Tools &amp; Care
            </span>
          </div>
          <PillToggle
            checked={includeTools}
            onChange={(next) => onChangeBudgetTier(next ? 'balanced' : 'starter')}
            label="Add starter tools & neem oil"
            description="Hand trowel, 5L watering can & cold-pressed neem oil"
            trailing={
              <span className="font-mono text-[13px] text-text-primary tabular-nums">
                +{formatAmount(350)}
              </span>
            }
          />
        </section>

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
      </article>

      {/* SLIM RECEIPT RAIL (Right 4 cols): Order Summary, Load & Actions */}
      <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-3">
        <div className="rounded-2xl bg-surface border border-border p-4 flex flex-col gap-3.5 shadow-sm">
          {/* Receipt Header */}
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-dashed border-border">
            <div>
              <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                Order &amp; Load Summary
              </span>
              <div className="font-display text-[26px] leading-tight text-text-primary tabular-nums mt-0.5">
                <AnimatedNumber
                  value={plan.cost_breakdown.total_inr}
                  format={(n) => formatCurrencyWhole(n, currency)}
                />
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-secondary/12 text-secondary font-mono text-[11.5px] font-bold tabular-nums shrink-0">
              ~{plan.wet_weight_kg} kg wet
            </span>
          </div>

          {/* Receipt Line-Item Breakdown */}
          <dl className="flex flex-col gap-1.5 text-[12.5px]">
            {startMode === 'scratch' && (
              <div className="flex items-center justify-between gap-2">
                <dt className="font-body text-text-muted">
                  Pots ({plan.total_pots})
                </dt>
                <dd className="font-mono text-text-primary tabular-nums">
                  {formatAmount(plan.cost_breakdown.containers_inr)}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <dt className="font-body text-text-muted">Soil &amp; amendments</dt>
              <dd className="font-mono text-text-primary tabular-nums">
                {formatAmount(soilMixInr)}
              </dd>
            </div>
            {plan.cost_breakdown.tier_extras_inr > 0 && (
              <div className="flex items-center justify-between gap-2">
                <dt className="font-body text-text-muted">Starter tools &amp; neem</dt>
                <dd className="font-mono text-text-primary tabular-nums">
                  {formatAmount(plan.cost_breakdown.tier_extras_inr)}
                </dd>
              </div>
            )}
          </dl>

          {/* Compact Soil Mix Bar */}
          <div className="rounded-xl bg-raised/60 border border-border p-2.5">
            <SoilMixVisualBar
              compact
              soilKg={plan.soil_mix.garden_soil_kg}
              cocopeatKg={plan.soil_mix.cocopeat_kg}
              vermicompostKg={plan.soil_mix.vermicompost_kg}
              totalLiters={Math.round(plan.soil_mix.total_volume_liters)}
            />
          </div>

          {/* Warnings (only if present) */}
          {warningsCount > 0 && (
            <div className="flex flex-col gap-2">
              {(plan.container_warnings ?? []).map((warning) => (
                <div
                  key={warning.id}
                  role="status"
                  className="rounded-xl border border-status-error/40 bg-status-error/10 p-2.5 flex items-start gap-2"
                >
                  <MaterialIcon name="warning" size={15} className="text-status-error mt-0.5 shrink-0" />
                  <p className="font-body text-[12px] text-text-primary leading-snug">
                    {warning.message.en}
                  </p>
                </div>
              ))}
              {plan.sunlight_warnings.map((warning) => (
                <div
                  key={warning.id}
                  role="status"
                  className="rounded-xl border border-status-warning/40 bg-status-warning/10 p-2.5 flex items-start gap-2"
                >
                  <MaterialIcon name="wb_twilight" size={15} className="text-status-warning mt-0.5 shrink-0" />
                  <p className="font-body text-[12px] text-text-primary leading-snug">
                    {warning.message.en}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Primary CTA + Compact Export Actions */}
          <div className="no-print flex flex-col gap-2 pt-1">
            {onOpenGrid && (
              <BorderTrailAccent>
                <Button variant="primary" fullWidth onClick={onOpenGrid}>
                  <MaterialIcon name="grid_view" size={17} />
                  <span>Arrange on Terrace →</span>
                </Button>
              </BorderTrailAccent>
            )}

            <div className="grid grid-cols-3 gap-1.5">
              <Button variant="secondary" onClick={onSendWhatsApp} className="px-2">
                <MaterialIcon name="chat" size={15} />
                <span>WhatsApp</span>
              </Button>
              <Button variant="ghost" onClick={onDownloadPdf} className="px-2">
                <MaterialIcon name="picture_as_pdf" size={15} />
                <span>PDF</span>
              </Button>
              <Button variant="ghost" onClick={onSavePlan} className="px-2">
                <MaterialIcon name="bookmark" size={15} className="text-secondary" />
                <span>{t.result.savePlan}</span>
              </Button>
            </div>

            {onOpenChecklist && (
              <Button variant="ghost" fullWidth onClick={onOpenChecklist}>
                <MaterialIcon name="checklist" size={15} className="text-secondary" />
                <span>Open Setup Guide</span>
              </Button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
