import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { deleteSavedPlanApi, fetchSavedPlans } from '../api/client';
import { MaterialIcon } from '../components/MaterialIcon';
import { MagneticButton, useToast } from '../components/motion';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { PlantVisualThumb } from '../components/PlantVisualThumb';
import { SoilMixVisualBar } from '../components/SoilMixVisualBar';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { SavedPlanRecord } from '../types/garden';

interface SavedPlansPageProps {
  onBack: () => void;
  onStartNew: () => void;
  onOpenPlan: (record: SavedPlanRecord) => void;
  onPlansChanged?: () => void;
}

function formatPlantList(selectedPlants: Record<string, number>): string {
  return Object.entries(selectedPlants)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => {
      const name = id
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return `${name} × ${count}`;
    })
    .join(', ');
}

export function SavedPlansPage({
  onBack,
  onStartNew,
  onOpenPlan,
  onPlansChanged,
}: SavedPlansPageProps) {
  const { t } = useLang();
  const { token } = useAuth();
  const { formatWhole } = useCurrency();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const shouldReduceMotion = useReducedMotion();
  const [compareKeys, setCompareKeys] = useState<string[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);

  const plansQueryKey = useMemo(() => ['garden', 'plans', token] as const, [token]);

  const { data: plans = [] } = useQuery({
    queryKey: plansQueryKey,
    queryFn: () => fetchSavedPlans(token!),
    enabled: Boolean(token),
  });

  const handleDelete = async (id: string, _index: number, key: string) => {
    if (!token || !id) return;
    setActionError(null);
    try {
      await deleteSavedPlanApi(token, id);
      queryClient.setQueryData<SavedPlanRecord[]>(plansQueryKey, (prev = []) =>
        prev.filter((p) => p.id !== id)
      );
      setCompareKeys((prev) => prev.filter((k) => k !== key));
      onPlansChanged?.();
      showToast('Saved plan deleted', 'info');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete saved plan.');
    }
  };

  const toggleCompare = (key: string) => {
    setCompareKeys((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      if (prev.length >= 2) return [prev[1], key];
      return [...prev, key];
    });
  };

  const comparedPlans = useMemo(() => {
    if (compareKeys.length !== 2) return null;
    const byKey = new Map(plans.map((p) => [p.id || p.savedAt, p]));
    const first = byKey.get(compareKeys[0]);
    const second = byKey.get(compareKeys[1]);
    return first && second ? [first, second] : null;
  }, [compareKeys, plans]);

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col">
      <PageHeroHeader
        compact
        title={t.saved.heading}
        subtitle="Reopen any saved mix, compare estimated roof loads and costs side-by-side, or start a fresh layout."
        imageUrl={PAGE_HERO_IMAGES.saved}
        imageAlt="Potted plants on a sunlit rooftop terrace"
        backButton={{ label: 'Back', onClick: onBack }}
        actions={
          <MagneticButton
            onClick={onStartNew}
            className="min-h-[38px] px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors shadow"
          >
            <MaterialIcon name="add" size={16} weight={600} />
            <span>{t.saved.startNewButton}</span>
          </MagneticButton>
        }
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
        {actionError && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 font-body text-[13px] text-danger">
            {actionError}
          </div>
        )}
        {plans.length >= 2 && (
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="font-body text-[13px] text-text-muted inline-flex items-center gap-1.5">
              <MaterialIcon name="scale" size={16} className="text-accent-text" />
              <span>
                {compareKeys.length === 2
                  ? 'Comparing 2 plans side-by-side'
                  : `Select any 2 plans to compare (${compareKeys.length}/2)`}
              </span>
            </p>
            {compareKeys.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareKeys([])}
                className="font-label text-[12px] text-primary hover:underline inline-flex items-center gap-1"
              >
                <MaterialIcon name="close" size={13} weight={600} />
                <span>Clear</span>
              </button>
            )}
          </div>
        )}

        <AnimatePresence initial={false}>
          {comparedPlans && (
            <m.section
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6, filter: 'blur(2px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Compare saved plans"
              className="warm-card-tinted rounded-2xl p-4 sm:p-5 flex flex-col gap-3 border-t-[3px] border-t-secondary"
            >
            <div className="grid grid-cols-2 gap-3">
              {comparedPlans.map((planItem) => {
                const other = comparedPlans[0] === planItem ? comparedPlans[1] : comparedPlans[0];
                const isCheaper =
                  planItem.plan.cost_breakdown.total_inr < other.plan.cost_breakdown.total_inr;
                return (
                  <div
                    key={planItem.id || planItem.savedAt}
                    className="rounded-xl bg-surface-elevated border border-border p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-title-lg font-bold text-text-primary tabular-nums">
                          {formatWhole(planItem.plan.cost_breakdown.total_inr)}
                        </span>
                        {isCheaper && (
                          <span className="px-2 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[11px]">
                            Lower cost
                          </span>
                        )}
                      </div>
                      <span className="font-label text-[12px] text-text-muted capitalize">
                        {planItem.budgetTier} · {planItem.startMode === 'scratch' ? 'Grow bags' : 'Own pots'}
                      </span>
                    </div>

                    <div className="space-y-1 text-[12px] font-mono text-text-primary tabular-nums border-t border-border pt-2">
                      <div>
                        {planItem.plan.total_pots} {t.saved.potsLabel} · ~{planItem.plan.wet_weight_kg} kg
                      </div>
                      <div className="text-text-muted">
                        Mix: {planItem.plan.soil_mix.total_volume_liters}L (
                        {planItem.plan.soil_mix.garden_soil_kg}+
                        {planItem.plan.soil_mix.cocopeat_kg}+
                        {planItem.plan.soil_mix.vermicompost_kg}kg)
                      </div>
                    </div>

                    <p className="font-body text-[12px] text-text-muted line-clamp-2">
                      {formatPlantList(planItem.selectedPlants)}
                    </p>

                    <button
                      type="button"
                      onClick={() => onOpenPlan(planItem)}
                      className="w-full min-h-[38px] px-3 rounded-lg bg-accent text-on-accent font-label text-[13px] hover:bg-accent-hover transition-colors"
                    >
                      {t.saved.openPlanButton}
                    </button>
                  </div>
                );
              })}
            </div>
          </m.section>
        )}
        </AnimatePresence>

        {plans.length === 0 ? (
          <div className="border-y border-line py-14 px-4 flex flex-col items-center text-center gap-4 my-auto">
            <MaterialIcon name="potted_plant" size={30} className="text-primary" />
            <div className="flex flex-col gap-1.5 max-w-sm">
              <h2 className="font-display text-[24px] font-bold text-text-primary">
                {t.saved.emptyTitle}
              </h2>
              <p className="font-body text-body-md text-text-muted">
                {t.saved.emptyBody}
              </p>
            </div>
            <MagneticButton
              onClick={onStartNew}
              className="min-h-[48px] px-6 py-2.5 rounded-full bg-btn-primary-bg text-btn-primary-text font-label text-label-lg transition-colors hover:bg-btn-primary-hover inline-flex items-center gap-2"
            >
              <span>{t.saved.startNewButton}</span>
              <MaterialIcon name="arrow_forward" size={16} />
            </MagneticButton>
          </div>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {plans.map((item, idx) => {
              const key = item.id || item.savedAt;
              const isCompared = compareKeys.includes(key);
              const dateLabel = new Date(item.savedAt).toLocaleDateString(undefined, {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });
              const plantList = formatPlantList(item.selectedPlants);

              return (
                <li
                  key={key}
                  className={`py-5 px-2 sm:px-4 flex flex-col gap-4 transition-colors ${
                    isCompared ? 'bg-raised/55' : 'hover:bg-surface/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-2 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-3">
                        <span className="font-display text-[24px] font-extrabold text-text-primary tabular-nums leading-none">
                          {formatWhole(item.plan.cost_breakdown.total_inr)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11.5px] capitalize">
                          {item.budgetTier}
                        </span>
                        <span className="font-mono text-[12px] text-text-muted tabular-nums">
                          {dateLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex items-center -space-x-2 shrink-0">
                          {Object.entries(item.selectedPlants)
                            .filter(([, count]) => count > 0)
                            .slice(0, 4)
                            .map(([pid]) => (
                              <PlantVisualThumb
                                key={pid}
                                plantId={pid}
                                plantName={pid}
                                className="w-7 h-7 ring-2 ring-page"
                                roundedClass="rounded-full"
                              />
                            ))}
                        </div>
                        <p className="font-body text-body-md text-text-primary truncate">
                          {plantList}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] text-text-muted tabular-nums">
                        <span>
                          {item.plan.total_pots} {t.saved.potsLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.plan.soil_mix.total_volume_liters} L mix</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          ~{item.plan.wet_weight_kg} kg {t.saved.wetWeightLabel}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, idx, key)}
                      aria-label={t.saved.deleteAriaLabel}
                      className="w-9 h-9 rounded-lg text-text-muted hover:text-status-error hover:bg-raised/60 inline-flex items-center justify-center shrink-0 transition-colors"
                    >
                      <MaterialIcon name="delete" size={18} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-7">
                      <SoilMixVisualBar
                        compact
                        soilKg={item.plan.soil_mix.garden_soil_kg}
                        cocopeatKg={item.plan.soil_mix.cocopeat_kg}
                        vermicompostKg={item.plan.soil_mix.vermicompost_kg}
                        totalLiters={Math.round(item.plan.soil_mix.total_volume_liters)}
                      />
                    </div>

                    <div className="sm:col-span-5 flex items-center sm:justify-end gap-2">
                      {plans.length >= 2 && (
                        <button
                          type="button"
                          aria-pressed={isCompared}
                          onClick={() => toggleCompare(key)}
                          className={`min-h-[40px] px-3.5 rounded-full border font-label text-[12.5px] inline-flex items-center gap-1.5 transition-colors ${
                            isCompared
                              ? 'bg-primary text-on-primary border-primary'
                              : 'border-line text-text-primary hover:border-primary'
                          }`}
                        >
                          <MaterialIcon name="scale" size={15} />
                          <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenPlan(item)}
                        className="min-h-[40px] px-5 rounded-full bg-accent text-on-accent font-label text-[13px] font-semibold hover:bg-accent-hover transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>{t.saved.openPlanButton}</span>
                        <MaterialIcon name="arrow_forward" size={15} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
