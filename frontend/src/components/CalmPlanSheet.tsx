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
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';
import { Button, Card, HeroCard, StatTile } from './ui';
import {
  MathBreakdownDrawer,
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
  onOpenGrid?: () => void;
}

const STORY_STAGE_PHOTOS = [
  'https://images.pexels.com/photos/6913405/pexels-photo-6913405.jpeg?auto=compress&cs=tinysrgb&w=600',
  'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1588879460618-9249e7d947d1?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1611843467160-25afb8df1074?auto=format&fit=crop&w=600&q=80',
];

function parseHarvestRange(daysStr?: string): [number, number] {
  if (!daysStr) return [45, 65];
  const nums = daysStr.match(/\d+/g)?.map(Number) || [];
  if (nums.length >= 2) return [nums[0], Math.min(90, nums[1])];
  if (nums.length === 1) return [nums[0], Math.min(90, nums[0] + 15)];
  return [45, 65];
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
  isAuthenticated: _isAuthenticated,
  onOpenChecklist,
  onOpenGrid,
}: CalmPlanSheetProps) {
  const { t } = useLang();
  const { formatAmount, formatWhole } = useCurrency();
  const { priceBenchmarks, togglePlant, climateAdvice, city, cities, season } = usePlanner();
  const [mixHelpOpen, setMixHelpOpen] = useState(false);
  const [potsOpen, setPotsOpen] = useState(false);
  const [verifyPricesOpen, setVerifyPricesOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(true);
  const [boughtItems, setBoughtItems] = useState<Record<string, boolean>>({});
  const [doneSteps, setDoneSteps] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('terraceMaali_timeline_done_v1');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const toggleTimelineStep = (key: string) => {
    setDoneSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('terraceMaali_timeline_done_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const includeTools = budgetTier !== 'starter';
  const warningsCount =
    (plan.container_warnings?.length ?? 0) + plan.sunlight_warnings.length;

  // Compute "Buying full packs" total from priceBenchmarks + plan.shopping_list
  const fullPacksTotalInr = (() => {
    if (!plan.shopping_list || plan.shopping_list.length === 0) {
      return plan.cost_breakdown.total_inr;
    }
    const benchById = Object.fromEntries(priceBenchmarks.map((b) => [b.id, b.assumed_inr]));
    const parseGramsOrKg = (label: string): { qty: number; unit: 'kg' | 'g' } => {
      const m = label.match(/([\d.]+)\s*(kg|g)/i);
      if (!m) return { qty: 0, unit: 'kg' };
      return { qty: Number(m[1]), unit: m[2].toLowerCase() as 'kg' | 'g' };
    };

    let packsMaterialInr = 0;
    for (const pack of plan.shopping_list) {
      const name = pack.item.toLowerCase();
      const { qty, unit } = parseGramsOrKg(pack.total_bought_label);
      if (name.includes('soil')) {
        packsMaterialInr += qty * (unit === 'g' ? 0.001 : 1) * (benchById.garden_soil ?? 12);
      } else if (name.includes('coco')) {
        packsMaterialInr += qty * (unit === 'g' ? 0.001 : 1) * (benchById.cocopeat ?? 45);
      } else if (name.includes('compost')) {
        packsMaterialInr += qty * (unit === 'g' ? 0.001 : 1) * (benchById.vermicompost ?? 25);
      } else if (name.includes('neem')) {
        const grams = unit === 'kg' ? qty * 1000 : qty;
        packsMaterialInr += grams * (benchById.neem_cake ?? 0.08);
      }
    }

    const total =
      Math.round(packsMaterialInr) +
      plan.cost_breakdown.containers_inr +
      plan.cost_breakdown.tier_extras_inr;
    return Math.max(plan.cost_breakdown.total_inr, total);
  })();

  return (
    <div className="flex flex-col gap-3.5 pb-6">
      {/* HERO CARD: Teal 800/700 dark focal card with Marigold 200/300 numerals + 3 StatTiles */}
      <HeroCard className="flex flex-col gap-5">
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-label text-[12px] uppercase tracking-wide text-hero-muted">
              Buy full packs ≈
            </span>
            <div className="font-display text-[36px] sm:text-[40px] leading-none text-hero-numeral tabular-nums">
              <AnimatedNumber value={fullPacksTotalInr} format={formatWhole} />
            </div>
            <span className="font-body text-[14px] text-hero-muted tabular-nums mt-0.5">
              Exact materials: {formatWhole(plan.cost_breakdown.total_inr)}
            </span>
          </div>
          {onOpenGrid && (
            <button
              type="button"
              onClick={onOpenGrid}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 font-label text-[12.5px] text-hero-text hover:bg-white/20 inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <MaterialIcon name="grid_view" size={15} />
              <span>Arrange my pots →</span>
            </button>
          )}
        </header>

        <div className="grid grid-cols-3 gap-2.5">
          <StatTile onHero label="Pots" value={String(plan.total_pots)} />
          <StatTile onHero label="Pot space" value={`${Math.round(plan.soil_mix.total_volume_liters)} L`} />
          <StatTile onHero label="Wet weight" value={`~${plan.wet_weight_kg} kg`} />
        </div>
      </HeroCard>

      {/* Shareable "My Terrace Garden" Card */}
      {selectedEntries.length > 0 && (
        <Card tone="surface" className="p-4 sm:p-5 flex flex-col gap-3 border-2 border-dashed border-secondary/45">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-label text-[12px] uppercase tracking-wide text-accent-text block">
                Shareable Snapshot
              </span>
              <h3 className="font-headline text-headline-md text-text-primary">
                My {cities.find((c) => c.id === city)?.name || 'Terrace'} {season} Garden
              </h3>
            </div>
            <Button variant="secondary" onClick={onSendWhatsApp}>
              <MaterialIcon name="share" size={16} />
              <span>Share on WhatsApp</span>
            </Button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {selectedEntries.map((entry) => {
              const plant = catalog.find((p) => p.id === entry.plant_id);
              return (
                <div
                  key={entry.plant_id}
                  className="inline-flex items-center gap-1.5 pr-3 pl-1 py-1 rounded-full bg-raised border border-border"
                >
                  <PlantVisualThumb
                    plantId={entry.plant_id}
                    plantName={plant?.name.en || entry.plant_id}
                    className="w-6 h-6"
                    roundedClass="rounded-full"
                  />
                  <span className="font-label text-[12px] text-text-primary">
                    {entry.count}× {plant?.name.en.split('/')[0].trim() || entry.plant_id}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="font-body text-[14px] text-text-muted">
            <strong className="font-label text-text-primary">{plan.total_pots} pots</strong> ·{' '}
            <strong className="font-label text-text-primary">{formatWhole(fullPacksTotalInr)}</strong> ·{' '}
            40% soil / 30% coco / 30% compost · First harvest ~Week{' '}
            {Math.max(
              3,
              Math.round(
                Math.min(
                  ...selectedEntries.map((e) => {
                    const p = catalog.find((item) => item.id === e.plant_id);
                    return parseHarvestRange(p?.days_to_harvest)[0];
                  })
                ) / 7
              )
            )}
          </p>
        </Card>
      )}

      {/* 3 "Why you can trust this" Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="warm-card rounded-2xl p-3 flex flex-col gap-1">
          <span className="font-label text-[12px] text-accent-text inline-flex items-center gap-1.5">
            <MaterialIcon name="verified_user" size={15} />
            <span>Roof-safe weight</span>
          </span>
          <span className="font-body text-[12px] text-text-primary">
            {plan.terrace_load
              ? `Load under pots: ${plan.terrace_load.load_kg_per_sqft} kg/ft² (${plan.terrace_load.safety_level})`
              : `~${plan.wet_weight_kg} kg total wet load`}
          </span>
          <span className="font-body text-[11px] text-text-muted">
            Guide only, not a structural check
          </span>
        </div>

        <div className="warm-card rounded-2xl p-3 flex flex-col gap-1">
          <span className="font-label text-[12px] text-accent-text inline-flex items-center gap-1.5">
            <MaterialIcon name="compost" size={15} />
            <span>Light soil recipe</span>
          </span>
          <span className="font-body text-[12px] text-text-primary">
            {plan.soil_mix.garden_soil_kg} kg soil + {plan.soil_mix.cocopeat_kg} kg coco + {plan.soil_mix.vermicompost_kg} kg compost
          </span>
        </div>

        <div className="warm-card rounded-2xl p-3 flex flex-col gap-1">
          <span className="font-label text-[12px] text-accent-text inline-flex items-center gap-1.5">
            <MaterialIcon name="storefront" size={15} />
            <span>Nursery buying specs</span>
          </span>
          <span className="font-body text-[12px] text-text-primary">
            Thick sun-proof grow bags &amp; salt-free cocopeat
          </span>
        </div>
      </div>

      {/* Receipt-Style Shopping List */}
      <article className="warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-title-md text-text-primary">
            Shopping Receipt
          </h3>
          <span className="font-label text-[12px] text-text-muted">
            Tap items as you buy
          </span>
        </div>

        <ul className="rounded-xl bg-raised/45 border border-border divide-y divide-border">
          {startMode === 'scratch' &&
            plan.containers.map((group) => {
              const assigned = plantsByContainer[group.container_id] ?? [];
              const key = `bag-${group.container_id}`;
              const checked = Boolean(boughtItems[key]);
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => setBoughtItems((p) => ({ ...p, [key]: !checked }))}
                    className={`w-full text-left px-3.5 py-2.5 flex items-start justify-between gap-3 transition-opacity ${
                      checked ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MaterialIcon
                        name={checked ? 'check_box' : 'check_box_outline_blank'}
                        size={18}
                        className={checked ? 'text-secondary shrink-0 mt-0.5' : 'text-text-muted shrink-0 mt-0.5'}
                      />
                      <div className="min-w-0">
                        <div className={`font-label text-[14px] text-text-primary tabular-nums ${checked ? 'line-through' : ''}`}>
                          {group.count} × {group.label.en}
                        </div>
                        {assigned.length > 0 && (
                          <div className="font-body text-[12px] text-text-muted">
                            For {assigned.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-[13px] text-text-primary tabular-nums shrink-0">
                      {formatAmount(group.total_price_inr)}
                    </span>
                  </button>
                </li>
              );
            })}

          {plan.shopping_list && plan.shopping_list.length > 0 ? (
            plan.shopping_list.map((pack) => {
              const key = `pack-${pack.item}`;
              const checked = Boolean(boughtItems[key]);
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => setBoughtItems((p) => ({ ...p, [key]: !checked }))}
                    className={`w-full text-left px-3.5 py-2.5 flex items-start justify-between gap-3 transition-opacity ${
                      checked ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MaterialIcon
                        name={checked ? 'check_box' : 'check_box_outline_blank'}
                        size={18}
                        className={checked ? 'text-secondary shrink-0 mt-0.5' : 'text-text-muted shrink-0 mt-0.5'}
                      />
                      <div className="min-w-0">
                        <div className={`font-body text-[14px] text-text-primary ${checked ? 'line-through' : ''}`}>
                          {pack.item} · <strong className="font-mono">{pack.packs_to_buy} × {pack.pack_size_label}</strong>
                        </div>
                        <div className="font-body text-[12px] text-text-muted">
                          Need {pack.needed_label} · {pack.leftover_note}
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })
          ) : (
            <li className="px-3.5 py-2.5 font-body text-[13px] text-text-muted">
              {plan.soil_mix.garden_soil_kg} kg soil · {plan.soil_mix.cocopeat_kg} kg cocopeat · {plan.soil_mix.vermicompost_kg} kg compost · {plan.soil_mix.neem_cake_g} g neem cake
            </li>
          )}
        </ul>

        <div className="rounded-xl bg-raised/45 border border-border p-3">
          <SoilMixVisualBar
            compact
            soilKg={plan.soil_mix.garden_soil_kg}
            cocopeatKg={plan.soil_mix.cocopeat_kg}
            vermicompostKg={plan.soil_mix.vermicompost_kg}
            totalLiters={Math.round(plan.soil_mix.total_volume_liters)}
          />
        </div>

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

        {/* Sticky Action Bar: Send to WhatsApp (primary), Download PDF, Save plan */}
        <div className="no-print sticky bottom-2 z-20 rounded-2xl bg-surface/95 backdrop-blur-sm border border-border p-2.5 shadow-soft flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={onSendWhatsApp} className="flex-1">
            <MaterialIcon name="chat" size={17} />
            <span>Send to WhatsApp</span>
          </Button>
          <Button variant="ghost" onClick={onDownloadPdf}>
            <MaterialIcon name="picture_as_pdf" size={16} />
            <span>PDF</span>
          </Button>
          <Button variant="ghost" onClick={onSavePlan}>
            <MaterialIcon name="bookmark" size={16} className="text-secondary" />
            <span>{t.result.savePlan}</span>
          </Button>
          {onOpenChecklist && (
            <Button variant="ghost" onClick={onOpenChecklist}>
              <MaterialIcon name="checklist" size={16} className="text-secondary" />
              <span>Setup Guide</span>
            </Button>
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

              {(climateAdvice || plan.seasonal_guidance) && (
                <div className="rounded-lg bg-raised border border-border p-3 flex flex-col gap-1.5">
                  <span className="font-label text-[12px] text-accent-text inline-flex items-center gap-1.5">
                    <MaterialIcon name="thermostat" size={15} />
                    <span>
                      {climateAdvice ? climateAdvice.mode_title : plan.seasonal_guidance!.headline}
                    </span>
                  </span>
                  <p className="font-body text-[12px] text-text-primary">
                    {climateAdvice ? climateAdvice.soil_mix_tweak : plan.seasonal_guidance!.watering_adjustment}
                  </p>
                  <p className="font-body text-[12px] text-text-muted">
                    {climateAdvice ? climateAdvice.watering_rule : plan.seasonal_guidance!.shielding_or_drainage}
                  </p>
                  {climateAdvice && climateAdvice.crop_alerts.some((a) => a.status !== 'thrives') && (
                    <div className="pt-1 space-y-1">
                      {climateAdvice.crop_alerts
                        .filter((a) => a.status !== 'thrives')
                        .map((a) => (
                          <p key={a.plant_id} className="font-body text-[11.5px] text-status-warning">
                            • <strong>{a.plant_name}:</strong> {a.message}
                          </p>
                        ))}
                    </div>
                  )}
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
              <m.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="pt-2 border-t border-border flex flex-col gap-3"
              >
                {/* Compact Harvest Readiness Pills */}
                {selectedEntries.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEntries.map((entry) => {
                      const plant = catalog.find((p) => p.id === entry.plant_id);
                      if (!plant) return null;
                      const [hStart] = parseHarvestRange(plant.days_to_harvest);
                      return (
                        <span
                          key={plant.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-raised border border-border font-label text-[11.5px] text-text-primary"
                        >
                          <PlantVisualThumb
                            plantId={plant.id}
                            plantName={plant.name.en}
                            className="w-4 h-4"
                            roundedClass="rounded-full"
                          />
                          <span>{plant.name.en.split('/')[0].trim()}</span>
                          <span className="text-secondary font-semibold">~{hStart}d</span>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Visual Photo Story Strip (Option 1) */}
                <div className="flex gap-2.5 overflow-x-auto pb-1 snap-x snap-mandatory">
                  {plan.care_timeline.map((step, idx) => {
                    const isDone = Boolean(doneSteps[step.window]);
                    const photo = STORY_STAGE_PHOTOS[idx % STORY_STAGE_PHOTOS.length];
                    const shortAction = step.tasks[0] || step.title;
                    return (
                      <button
                        key={step.window}
                        type="button"
                        onClick={() => toggleTimelineStep(step.window)}
                        className={`snap-start shrink-0 w-[180px] rounded-xl overflow-hidden border text-left transition-all flex flex-col ${
                          isDone
                            ? 'border-secondary bg-raised/70 opacity-75'
                            : 'border-border bg-raised hover:border-selected-border'
                        }`}
                      >
                        <div className="relative h-24 w-full overflow-hidden">
                          <img
                            src={photo}
                            alt={step.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-surface/95 text-text-primary font-mono text-[10px] font-semibold">
                            {step.window}
                          </span>
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-surface/90 inline-flex items-center justify-center">
                            <MaterialIcon
                              name={isDone ? 'check_circle' : 'radio_button_unchecked'}
                              size={16}
                              className={isDone ? 'text-secondary' : 'text-text-muted'}
                            />
                          </span>
                        </div>
                        <div className="p-2.5 flex flex-col gap-0.5">
                          <span className={`font-label text-[12.5px] text-text-primary leading-snug line-clamp-1 ${isDone ? 'line-through' : ''}`}>
                            {step.title}
                          </span>
                          <span className="font-body text-[11px] text-text-muted leading-snug line-clamp-2">
                            {shortAction}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </m.div>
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
