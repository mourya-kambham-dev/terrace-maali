import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  calculatePlan,
  createSavedPlan,
  fetchCities,
  fetchClimateAdvice,
  fetchContainers,
  fetchPlants,
  fetchPriceBenchmarks,
  fetchSavedPlans,
  fetchWorkedExamples,
} from '../api/client';
import { useAuth } from './AuthContext';
import {
  ApiContainer,
  ApiPlant,
  BudgetTier,
  CityClimateProfile,
  CityId,
  ClimateAdviceResponse,
  OptimizedPlantPick,
  PlanResponseData,
  PlantId,
  PriceBenchmark,
  SavedPlanRecord,
  Season,
  StartMode,
  SunlightBand,
  UnitCostOverrides,
  WorkedExample,
} from '../types/garden';

const DRAFT_STORAGE_KEY = 'terraceMaali_draft_v1';

interface DraftState {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  season: Season;
  city: CityId;
  selectedPlants: Record<PlantId, number>;
  potOverrides: Record<PlantId, string>;
  unitCosts: UnitCostOverrides;
}

const DEFAULT_DRAFT: DraftState = {
  startMode: 'scratch',
  budgetTier: 'starter',
  sunlightBand: 'full',
  season: 'summer',
  city: 'bengaluru',
  selectedPlants: {},
  potOverrides: {},
  unitCosts: {},
};

function loadDraft(): DraftState {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return DEFAULT_DRAFT;
    const parsed = JSON.parse(raw) as Partial<DraftState>;
    return {
      startMode: parsed.startMode ?? DEFAULT_DRAFT.startMode,
      budgetTier: parsed.budgetTier ?? DEFAULT_DRAFT.budgetTier,
      sunlightBand: parsed.sunlightBand ?? DEFAULT_DRAFT.sunlightBand,
      season: parsed.season ?? DEFAULT_DRAFT.season,
      city: parsed.city ?? DEFAULT_DRAFT.city,
      selectedPlants: parsed.selectedPlants ?? DEFAULT_DRAFT.selectedPlants,
      potOverrides: parsed.potOverrides ?? {},
      unitCosts: parsed.unitCosts ?? {},
    };
  } catch {
    return DEFAULT_DRAFT;
  }
}

function omitKey<T extends Record<string, unknown>>(obj: T, key: string): T {
  const next = { ...obj };
  delete next[key];
  return next;
}

interface PlannerContextValue {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  season: Season;
  city: CityId;
  cities: CityClimateProfile[];
  climateAdvice: ClimateAdviceResponse | null;
  selectedPlants: Record<PlantId, number>;
  potOverrides: Record<PlantId, string>;
  unitCosts: UnitCostOverrides;
  selectedEntries: { plant_id: string; count: number; container_id?: string }[];
  planResult: PlanResponseData | null;
  isCalculating: boolean;
  planError: string | null;
  catalog: ApiPlant[];
  containers: ApiContainer[];
  priceBenchmarks: PriceBenchmark[];
  workedExamples: WorkedExample[];
  savedCount: number;
  returnToSave: boolean;
  autoSaveOnMount: boolean;
  setStartMode: (mode: StartMode) => void;
  setBudgetTier: (tier: BudgetTier) => void;
  setSunlightBand: (band: SunlightBand) => void;
  setSeason: (season: Season) => void;
  setCity: (city: CityId) => void;
  setUnitCosts: (costs: UnitCostOverrides) => void;
  resetUnitCosts: () => void;
  togglePlant: (id: PlantId) => void;
  changeQuantity: (id: PlantId, delta: number) => void;
  changePotSize: (plantId: PlantId, containerId: string) => void;
  applyPreset: (plants: Record<PlantId, number>) => void;
  applyOptimizedPicks: (picks: OptimizedPlantPick[]) => void;
  applyWorkedExample: (example: WorkedExample) => void;
  clearPlants: () => void;
  openSavedPlan: (record: SavedPlanRecord) => void;
  savePlanToStorage: (plan: PlanResponseData) => void;
  refreshSavedCount: () => void;
  recalculate: () => void;
  setReturnToSave: (val: boolean) => void;
  setAutoSaveOnMount: (val: boolean) => void;
}

const PlannerContext = createContext<PlannerContextValue | undefined>(undefined);

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<DraftState>(() => loadDraft());
  const [returnToSave, setReturnToSave] = useState(false);
  const [autoSaveOnMount, setAutoSaveOnMount] = useState(false);

  const [catalog, setCatalog] = useState<ApiPlant[]>([]);
  const [containers, setContainers] = useState<ApiContainer[]>([]);
  const [priceBenchmarks, setPriceBenchmarks] = useState<PriceBenchmark[]>([]);
  const [workedExamples, setWorkedExamples] = useState<WorkedExample[]>([]);
  const [cities, setCities] = useState<CityClimateProfile[]>([]);
  const [climateAdvice, setClimateAdvice] = useState<ClimateAdviceResponse | null>(null);
  const [planResult, setPlanResult] = useState<PlanResponseData | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [recalcToken, setRecalcToken] = useState(0);

  const requestSeqRef = useRef(0);

  const plansQueryKey = useMemo(() => ['garden', 'plans', token] as const, [token]);

  const { data: savedPlansData = [] } = useQuery({
    queryKey: plansQueryKey,
    queryFn: () => fetchSavedPlans(token!),
    enabled: Boolean(token),
  });

  const savedCount = token ? savedPlansData.length : 0;

  const refreshSavedCount = useCallback(() => {
    if (!token) return;
    queryClient.invalidateQueries({ queryKey: plansQueryKey });
  }, [queryClient, plansQueryKey, token]);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchPlants().catch(() => [] as ApiPlant[]),
      fetchContainers().catch(() => [] as ApiContainer[]),
      fetchPriceBenchmarks().catch(() => [] as PriceBenchmark[]),
      fetchWorkedExamples().catch(() => [] as WorkedExample[]),
      fetchCities().catch(() => [] as CityClimateProfile[]),
    ]).then(([allPlants, allContainers, allBenchmarks, allExamples, allCities]) => {
      if (!cancelled) {
        setCatalog(allPlants);
        setContainers(allContainers);
        setPriceBenchmarks(allBenchmarks);
        setWorkedExamples(allExamples);
        setCities(allCities);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedEntries = useMemo(
    () =>
      Object.entries(draft.selectedPlants)
        .filter(([, count]) => count > 0)
        .map(([plant_id, count]) => ({
          plant_id,
          count,
          ...(draft.potOverrides[plant_id]
            ? { container_id: draft.potOverrides[plant_id] }
            : {}),
        })),
    [draft.potOverrides, draft.selectedPlants]
  );

  // Debounced 250ms POST /api/calculate-plan shared by desktop & mobile
  useEffect(() => {
    if (selectedEntries.length === 0) {
      setPlanResult(null);
      setIsCalculating(false);
      setPlanError(null);
      return;
    }

    const seq = ++requestSeqRef.current;
    setIsCalculating(true);
    setPlanError(null);

    const timer = window.setTimeout(() => {
      const hasUnitOverrides = Object.values(draft.unitCosts).some(
        (v) => typeof v === 'number' && Number.isFinite(v) && v > 0
      );
      calculatePlan({
        mode: draft.startMode === 'existing' ? 'existing_pots' : 'scratch',
        budget_tier: draft.budgetTier,
        sunlight_hours_band: draft.sunlightBand,
        season: draft.season,
        plants: selectedEntries,
        ...(hasUnitOverrides ? { unit_costs: draft.unitCosts } : {}),
      })
        .then((data) => {
          if (seq === requestSeqRef.current) {
            setPlanResult(data);
            setPlanError(null);
          }
        })
        .catch((err: unknown) => {
          if (seq === requestSeqRef.current) {
            setPlanError(err instanceof Error ? err.message : 'Failed to calculate plan');
          }
        })
        .finally(() => {
          if (seq === requestSeqRef.current) {
            setIsCalculating(false);
          }
        });
    }, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    selectedEntries,
    draft.startMode,
    draft.budgetTier,
    draft.sunlightBand,
    draft.season,
    draft.unitCosts,
    recalcToken,
  ]);

  const setStartMode = useCallback((startMode: StartMode) => {
    setDraft((prev) => ({ ...prev, startMode }));
  }, []);

  const setBudgetTier = useCallback((budgetTier: BudgetTier) => {
    setDraft((prev) => ({ ...prev, budgetTier }));
  }, []);

  const setSunlightBand = useCallback((sunlightBand: SunlightBand) => {
    setDraft((prev) => ({ ...prev, sunlightBand }));
  }, []);

  const setSeason = useCallback((season: Season) => {
    setDraft((prev) => ({ ...prev, season }));
  }, []);

  const setCity = useCallback((city: CityId) => {
    setDraft((prev) => ({ ...prev, city }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const plantIds = Object.keys(draft.selectedPlants).filter(
      (id) => (draft.selectedPlants[id] || 0) > 0
    );
    fetchClimateAdvice(draft.city, draft.season, plantIds)
      .then((res) => {
        if (!cancelled) setClimateAdvice(res);
      })
      .catch(() => {
        // non-blocking climate advice
      });
    return () => {
      cancelled = true;
    };
  }, [draft.city, draft.season, draft.selectedPlants]);

  const setUnitCosts = useCallback((unitCosts: UnitCostOverrides) => {
    setDraft((prev) => ({ ...prev, unitCosts }));
  }, []);

  const resetUnitCosts = useCallback(() => {
    setDraft((prev) => ({ ...prev, unitCosts: {} }));
  }, []);

  const togglePlant = useCallback((id: PlantId) => {
    setDraft((prev) => {
      const isSelected = (prev.selectedPlants[id] || 0) > 0;
      if (isSelected) {
        return {
          ...prev,
          selectedPlants: omitKey(prev.selectedPlants, id),
          potOverrides: omitKey(prev.potOverrides, id),
        };
      }
      return {
        ...prev,
        selectedPlants: {
          ...prev.selectedPlants,
          [id]: 1,
        },
      };
    });
  }, []);

  const changeQuantity = useCallback((id: PlantId, delta: number) => {
    setDraft((prev) => {
      const current = prev.selectedPlants[id] || 0;
      const next = current + delta;
      if (next <= 0) {
        return {
          ...prev,
          selectedPlants: omitKey(prev.selectedPlants, id),
          potOverrides: omitKey(prev.potOverrides, id),
        };
      }
      return {
        ...prev,
        selectedPlants: { ...prev.selectedPlants, [id]: Math.min(12, next) },
      };
    });
  }, []);

  const changePotSize = useCallback((plantId: PlantId, containerId: string) => {
    setDraft((prev) => ({
      ...prev,
      potOverrides: { ...prev.potOverrides, [plantId]: containerId },
    }));
  }, []);

  const applyPreset = useCallback((plants: Record<PlantId, number>) => {
    setDraft((prev) => ({
      ...prev,
      selectedPlants: plants,
      potOverrides: {},
    }));
  }, []);

  const applyOptimizedPicks = useCallback((picks: OptimizedPlantPick[]) => {
    const nextPlants: Record<PlantId, number> = {};
    const nextPots: Record<PlantId, string> = {};
    for (const pick of picks) {
      nextPlants[pick.plant_id] = pick.count;
      if (pick.container_id) {
        nextPots[pick.plant_id] = pick.container_id;
      }
    }
    setDraft((prev) => ({
      ...prev,
      selectedPlants: nextPlants,
      potOverrides: nextPots,
    }));
  }, []);

  const applyWorkedExample = useCallback((example: WorkedExample) => {
    const nextPlants: Record<PlantId, number> = {};
    const nextOverrides: Record<PlantId, string> = {};
    for (const sel of example.plants) {
      nextPlants[sel.plant_id] = (nextPlants[sel.plant_id] || 0) + sel.count;
      if (sel.container_id) {
        nextOverrides[sel.plant_id] = sel.container_id;
      }
    }
    setDraft((prev) => ({
      startMode: example.mode === 'existing_pots' ? 'existing' : 'scratch',
      budgetTier: example.budget_tier,
      sunlightBand: example.sunlight_hours_band,
      season: prev.season,
      city: prev.city,
      selectedPlants: nextPlants,
      potOverrides: nextOverrides,
      unitCosts: {},
    }));
  }, []);

  const clearPlants = useCallback(() => {
    setDraft((prev) => ({
      ...prev,
      selectedPlants: {},
      potOverrides: {},
    }));
  }, []);

  const openSavedPlan = useCallback((record: SavedPlanRecord) => {
    const assumptions = record.plan?.assumptions;
    const restoredCosts: UnitCostOverrides = assumptions
      ? {
          garden_soil_inr_per_kg: assumptions.garden_soil_inr_per_kg,
          cocopeat_inr_per_kg: assumptions.cocopeat_inr_per_kg,
          vermicompost_inr_per_kg: assumptions.vermicompost_inr_per_kg,
          neem_cake_inr_per_g: assumptions.neem_cake_inr_per_g,
        }
      : {};
    setDraft((prev) => ({
      startMode: record.startMode,
      budgetTier: record.budgetTier,
      sunlightBand: record.sunlightBand ?? 'full',
      season: prev.season,
      city: prev.city,
      selectedPlants: record.selectedPlants,
      potOverrides: record.potOverrides ?? {},
      unitCosts: restoredCosts,
    }));
  }, []);

  const savePlanToStorage = useCallback(
    (currentPlan: PlanResponseData) => {
      if (!token) return;
      createSavedPlan(token, {
        startMode: draft.startMode,
        budgetTier: draft.budgetTier,
        sunlightBand: draft.sunlightBand,
        selectedPlants: draft.selectedPlants,
        potOverrides: draft.potOverrides,
        plan: currentPlan,
      })
        .then((created) => {
          queryClient.setQueryData<SavedPlanRecord[]>(plansQueryKey, (prev = []) => [
            created,
            ...prev,
          ]);
        })
        .catch((err) => {
          setPlanError(err instanceof Error ? err.message : 'Failed to save plan to Supabase.');
        });
    },
    [
      draft.budgetTier,
      draft.potOverrides,
      draft.selectedPlants,
      draft.startMode,
      draft.sunlightBand,
      plansQueryKey,
      queryClient,
      token,
    ]
  );

  const recalculate = useCallback(() => {
    setRecalcToken((k) => k + 1);
  }, []);

  const value = useMemo<PlannerContextValue>(
    () => ({
      startMode: draft.startMode,
      budgetTier: draft.budgetTier,
      sunlightBand: draft.sunlightBand,
      season: draft.season,
      city: draft.city,
      cities,
      climateAdvice,
      selectedPlants: draft.selectedPlants,
      potOverrides: draft.potOverrides,
      unitCosts: draft.unitCosts,
      selectedEntries,
      planResult,
      isCalculating,
      planError,
      catalog,
      containers,
      priceBenchmarks,
      workedExamples,
      savedCount,
      returnToSave,
      autoSaveOnMount,
      setStartMode,
      setBudgetTier,
      setSunlightBand,
      setSeason,
      setCity,
      setUnitCosts,
      resetUnitCosts,
      togglePlant,
      changeQuantity,
      changePotSize,
      applyPreset,
      applyOptimizedPicks,
      applyWorkedExample,
      clearPlants,
      openSavedPlan,
      savePlanToStorage,
      refreshSavedCount,
      recalculate,
      setReturnToSave,
      setAutoSaveOnMount,
    }),
    [
      applyOptimizedPicks,
      applyPreset,
      applyWorkedExample,
      autoSaveOnMount,
      catalog,
      changePotSize,
      changeQuantity,
      cities,
      clearPlants,
      climateAdvice,
      containers,
      priceBenchmarks,
      workedExamples,
      draft.budgetTier,
      draft.city,
      draft.potOverrides,
      draft.season,
      draft.selectedPlants,
      draft.startMode,
      draft.sunlightBand,
      draft.unitCosts,
      isCalculating,
      openSavedPlan,
      planError,
      planResult,
      recalculate,
      refreshSavedCount,
      resetUnitCosts,
      returnToSave,
      savePlanToStorage,
      savedCount,
      selectedEntries,
      setBudgetTier,
      setCity,
      setSeason,
      setStartMode,
      setSunlightBand,
      setUnitCosts,
      togglePlant,
    ]
  );

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return ctx;
}
