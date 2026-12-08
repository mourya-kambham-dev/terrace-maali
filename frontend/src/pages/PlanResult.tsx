import { ArrowLeft, CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { calculatePlan, fetchPlants } from '../api/client';
import {
  BuyingSpecsCard,
  GrowBagsCard,
  MathBreakdownDrawer,
  PlanBudgetCard,
  PlanResultSkeleton,
  PlanShareActions,
  PlanWarningsAndTips,
  SoilMixCard,
  WetWeightCard,
} from '../components/PlanResultCards';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import {
  ApiPlant,
  BudgetTier,
  PlanResponseData,
  PlantId,
  StartMode,
  SunlightBand,
} from '../types/garden';

const SAVED_PLANS_KEY = 'terraceMaali_saved_plans_v1';

interface PlanResultProps {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  selectedPlants: Record<PlantId, number>;
  onBack: () => void;
  onEdit: () => void;
  onRequireAuth: () => void;
  autoSaveOnMount?: boolean;
  onAutoSaveHandled?: () => void;
}

function buildWhatsAppMessage(
  plan: PlanResponseData,
  selectedEntries: { plant_id: string; count: number }[],
  cocopeatExpandedL: number
): string {
  const plantsLine = selectedEntries
    .map((item) => `${item.plant_id.replace(/_/g, ' ')} × ${item.count}`)
    .join(', ');

  const bagsLine =
    plan.mode === 'existing_pots'
      ? 'Using existing pots'
      : plan.containers.map((c) => `${c.count} × ${c.label.en}`).join(', ');

  const specsLines = plan.buying_specs.map((spec) => `✓ ${spec.title.en}`).join('\n');

  return [
    '🌱 *terraceMaali Nursery Shopping List*',
    `Plants (${plan.total_pots} pots): ${plantsLine}`,
    '',
    `🪴 *40-30-30 Soil Mix (${plan.soil_mix.total_volume_liters} L):*`,
    `• Garden Soil: ${plan.soil_mix.garden_soil_kg} kg`,
    `• Dry Cocopeat: ${plan.soil_mix.cocopeat_kg} kg (expands to ~${cocopeatExpandedL} L)`,
    `• Vermicompost: ${plan.soil_mix.vermicompost_kg} kg`,
    `• Neem Cake: ${plan.soil_mix.neem_cake_g} g`,
    '',
    `🛍️ *Grow Bags:* ${bagsLine}`,
    `⚖️ *Roof-Safe Wet Weight:* ~${plan.wet_weight_kg} kg`,
    `💰 *Estimated Budget (${plan.budget_tier}):* ₹${plan.cost_breakdown.total_inr.toLocaleString('en-IN')}`,
    '',
    '*Buying Specs Checklist:*',
    specsLines,
  ].join('\n');
}

export function PlanResult({
  startMode,
  budgetTier,
  sunlightBand,
  selectedPlants,
  onBack,
  onEdit,
  onRequireAuth,
  autoSaveOnMount = false,
  onAutoSaveHandled,
}: PlanResultProps) {
  const { t } = useLang();
  const { isAuthenticated, user } = useAuth();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlanResponseData | null>(null);
  const [catalog, setCatalog] = useState<ApiPlant[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const selectedEntries = useMemo(
    () =>
      Object.entries(selectedPlants)
        .filter(([, count]) => count > 0)
        .map(([plant_id, count]) => ({ plant_id, count })),
    [selectedPlants]
  );

  useEffect(() => {
    if (selectedEntries.length === 0) {
      setPlan(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    Promise.all([
      calculatePlan({
        mode: startMode === 'existing' ? 'existing_pots' : 'scratch',
        budget_tier: budgetTier,
        sunlight_hours_band: sunlightBand,
        plants: selectedEntries,
      }),
      fetchPlants().catch(() => [] as ApiPlant[]),
    ])
      .then(([planData, plantsData]) => {
        if (!cancelled) {
          setPlan(planData);
          setCatalog(plantsData);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : t.result.errorHint);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedEntries, startMode, budgetTier, sunlightBand, reloadKey, t.result.errorHint]);

  const plantsByContainer = useMemo(() => {
    const map: Record<string, string[]> = {};
    const plantLookup = new Map(catalog.map((p) => [p.id, p]));
    for (const entry of selectedEntries) {
      const plant = plantLookup.get(entry.plant_id);
      if (!plant) continue;
      const cid = plant.recommended_container_id;
      const label = `${plant.name.en} × ${entry.count}`;
      map[cid] = map[cid] ? [...map[cid], label] : [label];
    }
    return map;
  }, [catalog, selectedEntries]);

  const totalPots =
    plan?.total_pots ?? selectedEntries.reduce((acc, item) => acc + item.count, 0);
  const plantCountText =
    selectedEntries.length === 1
      ? t.result.summarySinglePlant
      : `${selectedEntries.length} ${t.result.summaryPluralPlants}`;
  const potCountText =
    totalPots === 1
      ? t.result.summaryTotalPotsSingle
      : `${totalPots} ${t.result.summaryTotalPotsPlural}`;

  const cocopeatExpandedL = plan ? Math.round(plan.soil_mix.cocopeat_kg * 12) : 0;
  const estimatedSavings = plan
    ? Math.max(150, Math.round(plan.cost_breakdown.total_inr * 0.24))
    : 0;

  const persistPlanToLocalStorage = useCallback(
    (currentPlan: PlanResponseData) => {
      try {
        const existingRaw = localStorage.getItem(SAVED_PLANS_KEY);
        const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
        const record = {
          savedAt: new Date().toISOString(),
          userEmail: user?.email ?? 'guest',
          startMode,
          budgetTier,
          sunlightBand,
          selectedPlants,
          plan: currentPlan,
        };
        localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify([record, ...existing]));
      } catch {
        // ignore storage errors
      }
      setStatusMessage(t.result.statusPlanSaved);
    },
    [budgetTier, selectedPlants, startMode, sunlightBand, t.result.statusPlanSaved, user?.email]
  );

  useEffect(() => {
    if (autoSaveOnMount && isAuthenticated && plan) {
      persistPlanToLocalStorage(plan);
      onAutoSaveHandled?.();
    }
  }, [autoSaveOnMount, isAuthenticated, onAutoSaveHandled, persistPlanToLocalStorage, plan]);

  const handleDownloadPdf = () => {
    setStatusMessage(t.result.statusPdfReady);
    window.print();
  };

  const handleSendWhatsApp = () => {
    if (!plan) return;
    const text = buildWhatsAppMessage(plan, selectedEntries, cocopeatExpandedL);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setStatusMessage(t.result.statusWhatsAppOpened);
  };

  const handleSavePlan = () => {
    if (!plan) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    persistPlanToLocalStorage(plan);
  };

  return (
    <div className="step-enter print-container min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-3xl lg:max-w-4xl mx-auto">
      <div className="print-only pb-3 mb-3 border-b border-border">
        <h1 className="font-display text-headline-md text-text-primary">
          {t.result.printTitle}
        </h1>
      </div>

      <header className="no-print w-full bg-bg px-4 sm:px-6 pt-5 pb-3 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.result.backAriaLabel}
              className="w-11 h-11 -ml-2 rounded-full bg-transparent text-text-primary inline-flex items-center justify-center transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft size={22} weight="bold" aria-hidden="true" />
            </button>
            <h1 className="font-display text-headline-md text-text-primary">
              {t.result.heading}
            </h1>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="min-h-[44px] px-3 rounded-lg bg-transparent text-accent font-label text-label-md inline-flex items-center justify-center hover:bg-accent-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>{t.result.editButton}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-5 px-4 sm:px-6 py-5 w-full">
        <p className="font-body text-body-md text-text-muted tabular-nums">
          {plantCountText} · {potCountText} ·{' '}
          {startMode === 'scratch' ? t.result.summaryModeScratch : t.result.summaryModeExisting}
        </p>

        {error && (
          <div
            role="alert"
            className="no-print w-full rounded-xl bg-crimson-bg border border-border p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <WarningCircle
                size={20}
                weight="fill"
                className="text-crimson-icon shrink-0"
                aria-hidden="true"
              />
              <span className="font-body text-body-md text-crimson-text">
                {error} {t.result.errorHint}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md"
            >
              {t.result.retryButton}
            </button>
          </div>
        )}

        {isLoading && <PlanResultSkeleton />}

        {!isLoading && plan && (
          <>
            <PlanBudgetCard plan={plan} estimatedSavings={estimatedSavings} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              <SoilMixCard plan={plan} cocopeatExpandedL={cocopeatExpandedL} />
              <GrowBagsCard
                plan={plan}
                startMode={startMode}
                plantsByContainer={plantsByContainer}
              />
            </div>

            <MathBreakdownDrawer plan={plan} />
            <WetWeightCard plan={plan} />
            <BuyingSpecsCard plan={plan} />
            <PlanWarningsAndTips plan={plan} />
          </>
        )}

        <PlanShareActions
          hasPlan={Boolean(plan)}
          onDownloadPdf={handleDownloadPdf}
          onSendWhatsApp={handleSendWhatsApp}
        />

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="no-print w-full rounded-xl bg-clear-sky-tint border border-accent p-4 flex items-center gap-2.5"
          >
            <CheckCircle
              size={20}
              weight="fill"
              color="#006CA8"
              className="shrink-0"
              aria-hidden="true"
            />
            <span className="font-body text-body-md text-deep-sky">{statusMessage}</span>
          </div>
        )}
      </main>

      <footer className="no-print sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-4 sm:px-6 py-4 md:rounded-t-xl">
        <button
          type="button"
          disabled={!plan}
          onClick={handleSavePlan}
          className="w-full min-h-[52px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span>{isAuthenticated ? t.result.savePlan : t.result.signInToSave}</span>
        </button>
      </footer>
    </div>
  );
}
