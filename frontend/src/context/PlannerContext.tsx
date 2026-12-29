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
  activateSavedPlan,
  calculatePlan,
  createSavedPlan,
  fetchCities,
  fetchClimateAdvice,
  fetchContainers,
  fetchLocationContext,
  fetchPlants,
  fetchPriceBenchmarks,
  fetchSavedPlans,
  fetchWorkedExamples,
  updateSavedPlan,
} from '../api/client';
import { useAuth } from './AuthContext';
import {
  ActivatePlanResponse,
  ApiContainer,
  ApiPlant,
  BudgetTier,
  CityClimateProfile,
  CityId,
  ClimateAdviceResponse,
  LocationContextResponse,
  OptimizedPlantPick,
  PlanResponseData,
  PlantId,
  PriceBenchmark,
  SavedPlanRecord,
  Season,
  StartMode,
  SunlightBand,
  TerraceLayout,
  UnitCostOverrides,
  WorkedExample,
} from '../types/garden';

const DRAFT_STORAGE_KEY = 'terraceMaali_draft_v1';

const DEFAULT_TERRACE_LAYOUT: TerraceLayout = {
  size: 'medium',
  shade_edge: 'top',
  placements: [],
};

interface DraftState {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  season: Season;
  city: CityId;
  selectedPlants: Record<PlantId, number>;
  potOverrides: Record<PlantId, string>;
  unitCosts: UnitCostOverrides;
  terraceLayout: TerraceLayout;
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
  terraceLayout: DEFAULT_TERRACE_LAYOUT,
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
      terraceLayout: parsed.terraceLayout ?? DEFAULT_TERRACE_LAYOUT,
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
  terraceLayout: TerraceLayout;
  activeSavedPlanId: string | null;
  isActivating: boolean;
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
  locationContext: LocationContextResponse | null;
  isDetectingLocation: boolean;
  selectCityWithSeason: (city: CityId) => Promise<void>;
  detectLocation: () => Promise<void>;
  setUnitCosts: (costs: UnitCostOverrides) => void;
  resetUnitCosts: () => void;
  setTerraceLayout: (layout: TerraceLayout) => void;
  togglePlant: (id: PlantId) => void;
  changeQuantity: (id: PlantId, delta: number) => void;
  changePotSize: (plantId: PlantId, containerId: string) => void;
  applyPreset: (plants: Record<PlantId, number>) => void;
  togglePlantPack: (packPlants: Record<PlantId, number>) => void;
  applyOptimizedPicks: (picks: OptimizedPlantPick[]) => void;
  applyWorkedExample: (example: WorkedExample) => void;
  clearPlants: () => void;
  openSavedPlan: (record: SavedPlanRecord) => void;
  savePlanToStorage: (plan: PlanResponseData) => void;
  activateCurrentPlan: (plan?: PlanResponseData) => Promise<ActivatePlanResponse | null>;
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
  const [activeSavedPlanId, setActiveSavedPlanId] = useState<string | null>(null);
  const [isActivating, setIsActivating] = useState(false);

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
      queryClient
        .fetchQuery({ queryKey: ['plants'], queryFn: () => fetchPlants(), staleTime: 5 * 60_000 })
        .catch(() => [] as ApiPlant[]),
      queryClient
        .fetchQuery({ queryKey: ['containers'], queryFn: () => fetchContainers(), staleTime: 5 * 60_000 })
        .catch(() => [] as ApiContainer[]),
      queryClient
        .fetchQuery({
          queryKey: ['price-benchmarks'],
          queryFn: () => fetchPriceBenchmarks(),
          staleTime: 5 * 60_000,
        })
        .catch(() => [] as PriceBenchmark[]),
      queryClient
        .fetchQuery({
          queryKey: ['worked-examples'],
          queryFn: () => fetchWorkedExamples(),
          staleTime: 5 * 60_000,
        })
        .catch(() => [] as WorkedExample[]),
      queryClient
        .fetchQuery({ queryKey: ['cities'], queryFn: () => fetchCities(), staleTime: 5 * 60_000 })
        .catch(() => [] as CityClimateProfile[]),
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
  }, [queryClient]);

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

  const [locationContext, setLocationContext] = useState<LocationContextResponse | null>(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const selectCityWithSeason = useCallback(
    async (nextCity: CityId) => {
      setDraft((prev) => ({ ...prev, city: nextCity }));
      try {
        const ctx = await queryClient.fetchQuery({
          queryKey: ['location-context', nextCity],
          queryFn: () => fetchLocationContext({ city: nextCity }),
          staleTime: 600_000,
        });
        setLocationContext(ctx);
        setDraft((prev) => ({ ...prev, city: ctx.city, season: ctx.season }));
      } catch {
        // Keep selected city even if context endpoint is unavailable
      }
    },
    [queryClient]
  );

  const detectLocation = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setIsDetectingLocation(true);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 300_000,
        });
      });
      const ctx = await fetchLocationContext({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
      });
      setLocationContext(ctx);
      setDraft((prev) => ({ ...prev, city: ctx.city, season: ctx.season }));
    } catch {
      // User denied geolocation or lookup failed
    } finally {
      setIsDetectingLocation(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    queryClient
      .fetchQuery({
        queryKey: ['location-context', draft.city],
        queryFn: () => fetchLocationContext({ city: draft.city }),
        staleTime: 600_000,
      })
      .then((ctx) => {
        if (cancelled) return;
        setLocationContext(ctx);
        setDraft((prev) =>
          prev.season === ctx.season ? prev : { ...prev, season: ctx.season }
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [draft.city, queryClient]);

  useEffect(() => {
    let cancelled = false;
    const plantIds = Object.keys(draft.selectedPlants).filter(
      (id) => (draft.selectedPlants[id] || 0) > 0
    );
    queryClient
      .fetchQuery({
        queryKey: ['climate-advice', draft.city, draft.season, plantIds.join(',')],
        queryFn: () => fetchClimateAdvice(draft.city, draft.season, plantIds),
        staleTime: 60_000,
      })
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

  const togglePlantPack = useCallback((packPlants: Record<PlantId, number>) => {
    setDraft((prev) => {
      const entries = Object.entries(packPlants);
      const allActive = entries.every(
        ([pid, count]) => (prev.selectedPlants[pid] || 0) >= count
      );
      const nextPlants = { ...prev.selectedPlants };
      const nextOverrides = { ...prev.potOverrides };

      if (allActive) {
        for (const [pid, count] of entries) {
          const remaining = (nextPlants[pid] || 0) - count;
          if (remaining <= 0) {
            delete nextPlants[pid];
            delete nextOverrides[pid];
          } else {
            nextPlants[pid] = remaining;
          }
        }
      } else {
        for (const [pid, count] of entries) {
          nextPlants[pid] = Math.min(12, (nextPlants[pid] || 0) + count);
        }
      }

      return {
        ...prev,
        selectedPlants: nextPlants,
        potOverrides: nextOverrides,
      };
    });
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
      terraceLayout: {
        ...prev.terraceLayout,
        placements: [],
      },
    }));
    setActiveSavedPlanId(null);
  }, []);

  const setTerraceLayout = useCallback((layout: TerraceLayout) => {
    setDraft((prev) => ({
      ...prev,
      terraceLayout: layout,
    }));
  }, []);

  const clearPlants = useCallback(() => {
    setDraft((prev) => ({
      ...prev,
      selectedPlants: {},
      potOverrides: {},
      terraceLayout: { ...prev.terraceLayout, placements: [] },
    }));
    setActiveSavedPlanId(null);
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
      terraceLayout: record.layout?.size ? record.layout : prev.terraceLayout,
    }));
    setActiveSavedPlanId(record.id);
  }, []);

  const savePlanToStorage = useCallback(
    (currentPlan: PlanResponseData) => {
      if (!token) return;
      const payload = {
        status: 'draft' as const,
        startMode: draft.startMode,
        budgetTier: draft.budgetTier,
        sunlightBand: draft.sunlightBand,
        selectedPlants: draft.selectedPlants,
        potOverrides: draft.potOverrides,
        layout: draft.terraceLayout,
        plan: currentPlan,
      };
      const req = activeSavedPlanId
        ? updateSavedPlan(token, activeSavedPlanId, payload)
        : createSavedPlan(token, payload);

      req
        .then((saved) => {
          setActiveSavedPlanId(saved.id);
          queryClient.setQueryData<SavedPlanRecord[]>(plansQueryKey, (prev = []) => {
            const exists = prev.some((p) => p.id === saved.id);
            return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
          });
        })
        .catch((err) => {
          setPlanError(err instanceof Error ? err.message : 'Failed to save plan.');
        });
    },
    [
      activeSavedPlanId,
      draft.budgetTier,
      draft.potOverrides,
      draft.selectedPlants,
      draft.startMode,
      draft.sunlightBand,
      draft.terraceLayout,
      plansQueryKey,
      queryClient,
      token,
    ]
  );

  const activateCurrentPlan = useCallback(
    async (planOverride?: PlanResponseData): Promise<ActivatePlanResponse | null> => {
      const targetPlan = planOverride ?? planResult;
      if (!token || !targetPlan) return null;
      setIsActivating(true);
      try {
        let planId = activeSavedPlanId;
        const payload = {
          startMode: draft.startMode,
          budgetTier: draft.budgetTier,
          sunlightBand: draft.sunlightBand,
          selectedPlants: draft.selectedPlants,
          potOverrides: draft.potOverrides,
          layout: draft.terraceLayout,
          plan: targetPlan,
        };
        if (planId) {
          await updateSavedPlan(token, planId, payload);
        } else {
          const created = await createSavedPlan(token, { ...payload, status: 'draft' });
          planId = created.id;
          setActiveSavedPlanId(created.id);
        }
        const activated = await activateSavedPlan(token, planId);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: plansQueryKey }),
          queryClient.invalidateQueries({ queryKey: ['garden', 'pots', token] }),
        ]);
        return activated;
      } catch (err) {
        setPlanError(err instanceof Error ? err.message : 'Failed to start terrace.');
        return null;
      } finally {
        setIsActivating(false);
      }
    },
    [
      activeSavedPlanId,
      draft.budgetTier,
      draft.potOverrides,
      draft.selectedPlants,
      draft.startMode,
      draft.sunlightBand,
      draft.terraceLayout,
      planResult,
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
      terraceLayout: draft.terraceLayout,
      activeSavedPlanId,
      isActivating,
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
      locationContext,
      isDetectingLocation,
      selectCityWithSeason,
      detectLocation,
      setUnitCosts,
      resetUnitCosts,
      setTerraceLayout,
      togglePlantPack,
      togglePlant,
      changeQuantity,
      changePotSize,
      applyPreset,
      applyOptimizedPicks,
      applyWorkedExample,
      clearPlants,
      openSavedPlan,
      savePlanToStorage,
      activateCurrentPlan,
      refreshSavedCount,
      recalculate,
      setReturnToSave,
      setAutoSaveOnMount,
    }),
    [
      activateCurrentPlan,
      activeSavedPlanId,
      applyOptimizedPicks,
      applyPreset,
      togglePlantPack,
      applyWorkedExample,
      autoSaveOnMount,
      catalog,
      changePotSize,
      changeQuantity,
      cities,
      clearPlants,
      climateAdvice,
      containers,
      draft.terraceLayout,
      isActivating,
      priceBenchmarks,
      setTerraceLayout,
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
      locationContext,
      isDetectingLocation,
      selectCityWithSeason,
      detectLocation,
      setStartMode,
      setSunlightBand,
      setUnitCosts,
      togglePlantPack,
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
