import { m } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { calculatePlan, createSavedPlan, fetchContainers, fetchPlants, PlantQueryFilters } from '../api/client';
import { MaterialIcon } from '../components/MaterialIcon';
import { PlantCard } from '../components/PlantCard';
import { ShoppingListDrawer } from '../components/ShoppingListDrawer';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import {
  ApiContainer,
  ApiPlant,
  BudgetTier,
  PlanResponseData,
  PlantFilter,
  PlantId,
  StartMode,
  SunlightBand,
} from '../types/garden';

const SKELETON_SLOTS = ['ws1', 'ws2', 'ws3', 'ws4', 'ws5', 'ws6'] as const;

interface WorkspacePageProps {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  selectedPlants: Record<PlantId, number>;
  potOverrides: Record<PlantId, string>;
  onChangeStartMode: (mode: StartMode) => void;
  onChangeBudgetTier: (tier: BudgetTier) => void;
  onChangeSunlightBand: (band: SunlightBand) => void;
  onTogglePlant: (id: PlantId) => void;
  onChangeQuantity: (id: PlantId, delta: number) => void;
  onChangePotSize: (plantId: PlantId, containerId: string) => void;
  onApplyPreset: (plants: Record<PlantId, number>) => void;
  onRequireAuth: () => void;
  onOpenSavedPlans: () => void;
  onSavedCountChange: () => void;
  autoSaveOnMount?: boolean;
  onAutoSaveHandled?: () => void;
}

function toQueryFilters(filter: PlantFilter): PlantQueryFilters | undefined {
  switch (filter) {
    case 'full-sun':
      return { sun: 'full' };
    case 'partial-shade':
      return { sun: 'partial' };
    case 'tough':
      return { tag: 'tough' };
    case 'small-bags':
      return { max_bag: 12 };
    default:
      return undefined;
  }
}

export function WorkspacePage({
  startMode,
  budgetTier,
  sunlightBand,
  selectedPlants,
  potOverrides,
  onChangeStartMode,
  onChangeSunlightBand,
  onTogglePlant,
  onChangeQuantity,
  onChangePotSize,
  onApplyPreset,
  onRequireAuth,
  onOpenSavedPlans,
  onSavedCountChange,
  autoSaveOnMount = false,
  onAutoSaveHandled,
}: WorkspacePageProps) {
  const { t } = useLang();
  const { formatWhole } = useCurrency();
  const { isAuthenticated, token } = useAuth();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<PlantFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);

  const [catalog, setCatalog] = useState<ApiPlant[]>([]);
  const [filteredPlants, setFilteredPlants] = useState<ApiPlant[]>([]);
  const [containers, setContainers] = useState<ApiContainer[]>([]);
  const [plantsLoading, setPlantsLoading] = useState(true);
  const [plantsError, setPlantsError] = useState<string | null>(null);
  const [plantsReloadKey, setPlantsReloadKey] = useState(0);

  const [plan, setPlan] = useState<PlanResponseData | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchPlants().catch(() => [] as ApiPlant[]),
      fetchContainers().catch(() => [] as ApiContainer[]),
    ]).then(([allPlants, allContainers]) => {
      if (!cancelled) {
        setCatalog(allPlants);
        setContainers(allContainers);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setPlantsLoading(true);
    setPlantsError(null);

    fetchPlants(toQueryFilters(activeFilter))
      .then((data) => {
        if (!cancelled) setFilteredPlants(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPlantsError(err instanceof Error ? err.message : t.picker.errorHint);
        }
      })
      .finally(() => {
        if (!cancelled) setPlantsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeFilter, plantsReloadKey, t.picker.errorHint]);

  const selectedEntries = useMemo(
    () =>
      Object.entries(selectedPlants)
        .filter(([, count]) => count > 0)
        .map(([plant_id, count]) => ({
          plant_id,
          count,
          ...(potOverrides[plant_id] ? { container_id: potOverrides[plant_id] } : {}),
        })),
    [potOverrides, selectedPlants]
  );

  useEffect(() => {
    if (selectedEntries.length === 0) {
      setPlan(null);
      return;
    }

    let cancelled = false;
    calculatePlan({
      mode: startMode === 'existing' ? 'existing_pots' : 'scratch',
      budget_tier: budgetTier,
      sunlight_hours_band: sunlightBand,
      plants: selectedEntries,
    })
      .then((data) => {
        if (!cancelled) setPlan(data);
      })
      .catch(() => {
        // silent fallback if offline
      });

    return () => {
      cancelled = true;
    };
  }, [selectedEntries, startMode, budgetTier, sunlightBand]);

  const visiblePlants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredPlants;
    return filteredPlants.filter(
      (p) =>
        p.name.en.toLowerCase().includes(q) ||
        p.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [filteredPlants, searchQuery]);

  const plantsByContainer = useMemo(() => {
    const map: Record<string, string[]> = {};
    const plantLookup = new Map(catalog.map((p) => [p.id, p]));
    for (const entry of selectedEntries) {
      const plant = plantLookup.get(entry.plant_id);
      if (!plant) continue;
      const cid = potOverrides[entry.plant_id] || plant.recommended_container_id;
      const label = `${plant.name.en} × ${entry.count}`;
      map[cid] = map[cid] ? [...map[cid], label] : [label];
    }
    return map;
  }, [catalog, potOverrides, selectedEntries]);

  const persistPlanToLocalStorage = useCallback(
    (currentPlan: PlanResponseData) => {
      if (!token) return;
      createSavedPlan(token, {
        startMode,
        budgetTier,
        sunlightBand,
        selectedPlants,
        potOverrides,
        plan: currentPlan,
      })
        .then(() => {
          onSavedCountChange();
          setStatusMessage(t.result.statusPlanSaved);
        })
        .catch((err) => {
          setStatusMessage(
            err instanceof Error ? err.message : 'Could not save plan to Supabase.'
          );
        });
    },
    [
      budgetTier,
      onSavedCountChange,
      potOverrides,
      selectedPlants,
      startMode,
      sunlightBand,
      t.result.statusPlanSaved,
      token,
    ]
  );

  useEffect(() => {
    if (autoSaveOnMount && isAuthenticated && plan) {
      persistPlanToLocalStorage(plan);
      setIsDrawerOpen(true);
      onAutoSaveHandled?.();
    }
  }, [autoSaveOnMount, isAuthenticated, onAutoSaveHandled, persistPlanToLocalStorage, plan]);

  const handleDownloadPdf = () => {
    setStatusMessage(t.result.statusPdfReady);
    window.print();
  };

  const handleSendWhatsApp = () => {
    if (!plan) return;
    const cocopeatExpandedL = Math.round(plan.soil_mix.cocopeat_kg * 12);
    const plantsLine = selectedEntries
      .map((item) => `${item.plant_id.replace(/_/g, ' ')} × ${item.count}`)
      .join(', ');
    const bagsLine =
      plan.mode === 'existing_pots'
        ? t.result.whatsappExistingPots
        : plan.containers.map((c) => `${c.count} × ${c.label.en}`).join(', ');
    const specsLines = plan.buying_specs.map((spec) => `✓ ${spec.title.en}`).join('\n');

    const text = [
      `🌱 *${t.result.whatsappTitle}*`,
      `${plantsLine} (${plan.total_pots} ${t.saved.potsLabel})`,
      '',
      `🪴 *${t.result.soilHeading} (${plan.soil_mix.total_volume_liters} L):*`,
      `• ${t.result.soilGardenSoil}: ${plan.soil_mix.garden_soil_kg} ${t.result.unitKg}`,
      `• ${t.result.soilCocopeat}: ${plan.soil_mix.cocopeat_kg} ${t.result.unitKg} ${t.result.soilCocopeatExpandsPrefix}${cocopeatExpandedL} ${t.result.soilCocopeatExpandsSuffix}`,
      `• ${t.result.soilVermicompost}: ${plan.soil_mix.vermicompost_kg} ${t.result.unitKg}`,
      `• ${t.result.soilNeemCake}: ${plan.soil_mix.neem_cake_g} ${t.result.unitG}`,
      '',
      `🛍️ *${t.result.bagsHeading}:* ${bagsLine}`,
      `⚖️ *${t.result.wetWeightHeading}* ~${plan.wet_weight_kg} ${t.result.unitKg}`,
      `💰 *${t.result.budgetHeading} (${plan.budget_tier}):* ${formatWhole(plan.cost_breakdown.total_inr)}`,
      '',
      `*${t.result.whatsappSpecsHeading}*`,
      specsLines,
    ].join('\n');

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

  const filters: { id: PlantFilter; label: string }[] = [
    { id: 'all', label: t.picker.filterAll },
    { id: 'full-sun', label: t.picker.filterFullSun },
    { id: 'partial-shade', label: t.picker.filterPartialShade },
    { id: 'tough', label: t.picker.filterTough },
    { id: 'small-bags', label: t.picker.filterSmallBags },
  ];

  const presets: { id: string; label: string; plants: Record<PlantId, number> }[] = [
    { id: 'starter', label: t.workspace.presetStarter, plants: { tomato: 1, coriander: 1, chilli: 1 } },
    { id: 'herbs', label: t.workspace.presetHerbs, plants: { mint: 1, coriander: 1, tulsi: 1, lemongrass: 1 } },
    { id: 'veggies', label: t.workspace.presetVeggies, plants: { okra: 1, brinjal: 1, chilli: 1 } },
    { id: 'greens', label: '30-Day Greens', plants: { spinach: 1, fenugreek: 1, coriander: 1 } },
    { id: 'tadka', label: 'Curry & Tadka', plants: { curry_leaf: 1, chilli: 1, coriander: 1, tomato: 1 } },
    { id: 'salad', label: 'Salad & Cherry', plants: { cherry_tomato: 1, radish: 1, spinach: 1, mint: 1 } },
    { id: 'climbers', label: 'Cucumber & Gourds', plants: { cucumber: 1, bitter_gourd: 1, ridge_gourd: 1 } },
    { id: 'roots', label: 'Carrots & Beans', plants: { carrot: 1, beetroot: 1, french_beans: 1 } },
    { id: 'balcony', label: 'Herbs & Berries', plants: { sweet_basil: 1, spring_onion: 1, amaranthus: 1, strawberry: 1 } },
  ];

  const totalPots = selectedEntries.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-28 flex flex-col gap-5">
      {/* Compact Header + Quick Presets + Inline Mode/Sun Strip */}
      <section className="no-print flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-headline-md md:text-headline-lg text-text-primary">
              {t.workspace.heroTitle}
            </h1>
            <p className="font-body text-body-md text-text-muted">
              {t.workspace.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-full bg-surface border border-border">
              <button
                type="button"
                onClick={() => onChangeStartMode('scratch')}
                className={`px-3 py-1 rounded-full font-label text-[13px] inline-flex items-center gap-1 transition-colors ${
                  startMode === 'scratch'
                    ? 'bg-primary text-on-primary'
                    : 'text-text-primary hover:text-primary'
                }`}
              >
                <MaterialIcon name="shopping_bag" size={15} />
                <span>{t.workspace.modeScratchShort}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeStartMode('existing')}
                className={`px-3 py-1 rounded-full font-label text-[13px] inline-flex items-center gap-1 transition-colors ${
                  startMode === 'existing'
                    ? 'bg-primary text-on-primary'
                    : 'text-text-primary hover:text-primary'
                }`}
              >
                <MaterialIcon name="potted_plant" size={15} />
                <span>{t.workspace.modeExistingShort}</span>
              </button>
            </div>

            <select
              aria-label={t.setup.sunlightGroupLabel}
              value={sunlightBand}
              onChange={(e) => onChangeSunlightBand(e.target.value as SunlightBand)}
              className="min-h-[34px] px-3 py-1 rounded-full bg-surface border border-border font-label text-[13px] text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="full">{t.setup.sunFull}</option>
              <option value="partial">{t.setup.sunPartial}</option>
              <option value="shade">{t.setup.sunShade}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-[13px] text-text-muted inline-flex items-center gap-1">
            <MaterialIcon name="bolt" size={15} filled className="text-icon-gold" />
            <span>{t.workspace.presetsLabel}</span>
          </span>
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.plants)}
              className="min-h-[34px] px-3 py-1 rounded-full bg-surface-elevated border border-border font-label text-[13px] text-text-primary hover:border-accent hover:text-accent transition-colors active:scale-95"
            >
              {preset.label}
            </button>
          ))}
          {totalPots > 0 && (
            <button
              type="button"
              onClick={() => onApplyPreset({})}
              className="ml-auto font-label text-[13px] text-primary hover:underline"
            >
              {t.workspace.clearAllButton}
            </button>
          )}
        </div>
      </section>

      {/* Plant Dock: Search + Filter Chips + Visual Plant Grid */}
      <section className="no-print flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <div className="relative flex-1">
            <MaterialIcon
              name="search"
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.picker.searchPlaceholder}
              aria-label={t.picker.searchAriaLabel}
              className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl bg-surface-elevated border border-border font-body text-body-md text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-secondary-200 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.picker.clearSearchAriaLabel}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full inline-flex items-center justify-center text-text-muted hover:bg-surface"
              >
                <MaterialIcon name="close" size={16} />
              </button>
            )}
          </div>

          <nav aria-label={t.picker.filtersAriaLabel} className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {filters.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`relative shrink-0 whitespace-nowrap min-h-[38px] px-3.5 rounded-full font-label text-[13px] inline-flex items-center justify-center transition-colors ${
                    isActive
                      ? 'text-on-primary'
                      : 'bg-surface text-text-primary border border-border hover:border-primary'
                  }`}
                >
                  {isActive && (
                    <m.span
                      layoutId="dockFilterPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {plantsError && (
          <div
            role="alert"
            className="w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-error border border-border p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <MaterialIcon name="error" size={20} filled className="text-status-error" />
              <span className="font-body text-body-md text-text-primary">
                {plantsError} {t.picker.errorHint}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPlantsReloadKey((k) => k + 1)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md"
            >
              {t.picker.retryButton}
            </button>
          </div>
        )}

        {plantsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5" aria-busy="true">
            {SKELETON_SLOTS.map((slot) => (
              <div
                key={slot}
                className="warm-card rounded-xl p-4 h-40 flex flex-col justify-between animate-pulse"
              >
                <div className="w-10 h-10 rounded-xl bg-surface border border-border" />
                <div className="space-y-2">
                  <div className="h-4 w-3/4 rounded bg-border" />
                  <div className="h-4 w-1/2 rounded-full bg-tertiary-200" />
                </div>
              </div>
            ))}
          </div>
        ) : visiblePlants.length === 0 ? (
          <p className="font-body text-body-md text-text-muted py-8 text-center">
            {t.picker.emptyFilter}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 items-stretch">
            {visiblePlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                qty={selectedPlants[plant.id] || 0}
                isTipOpen={expandedTipId === plant.id}
                onTogglePlant={onTogglePlant}
                onChangeQuantity={onChangeQuantity}
                onToggleTip={(id) =>
                  setExpandedTipId((prev) => (prev === id ? null : id))
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Sticky Bottom Summary Bar + Shopping List Drawer Trigger */}
      <div className="no-print fixed bottom-0 inset-x-0 z-20 bg-surface-elevated/95 backdrop-blur-sm border-t border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <div className="flex flex-col">
              <span className="font-body text-[12px] text-text-muted">{t.workspace.kpiBudget}</span>
              <span className="font-mono text-title-lg text-text-primary tabular-nums">
                {plan ? formatWhole(plan.cost_breakdown.total_inr) : formatWhole(0)}
              </span>
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-body text-[12px] text-text-muted">{t.workspace.kpiVolume}</span>
              <span className="font-mono text-title-lg text-text-primary tabular-nums">
                {plan ? `${plan.soil_mix.total_volume_liters} L` : '0 L'}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-body text-[12px] text-text-muted">{t.workspace.kpiWeight}</span>
              <span className="font-mono text-title-lg text-text-primary tabular-nums">
                {plan ? `~${plan.wet_weight_kg} kg` : '0 kg'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={!plan}
            onClick={() => setIsDrawerOpen(true)}
            className="shrink-0 min-h-[48px] px-5 py-2.5 rounded-xl bg-accent text-on-accent font-label text-label-md sm:text-label-lg inline-flex items-center gap-2 hover:bg-accent-hover transition-colors active:scale-[0.985] disabled:opacity-50"
          >
            <span>{t.workspace.viewLivePlanButton}</span>
            <MaterialIcon name="arrow_forward" size={18} weight={600} />
          </button>
        </div>
      </div>

      {/* Slide-Over Shopping List & Mix Drawer */}
      <ShoppingListDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        plan={plan}
        startMode={startMode}
        selectedEntries={selectedEntries}
        catalog={catalog}
        containers={containers}
        potOverrides={potOverrides}
        plantsByContainer={plantsByContainer}
        statusMessage={statusMessage}
        onChangePotSize={onChangePotSize}
        onDownloadPdf={handleDownloadPdf}
        onSendWhatsApp={handleSendWhatsApp}
        onSavePlan={handleSavePlan}
        onOpenSavedPlans={onOpenSavedPlans}
      />
    </div>
  );
}
