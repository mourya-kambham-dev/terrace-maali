import {
  ActivatePlanResponse,
  ApiContainer,
  ApiPlant,
  AuthResponse,
  BasicsResponse,
  BatchCarePayload,
  CareDiagnosePayload,
  CareDiagnoseResponse,
  CareSymptom,
  CityClimateProfile,
  CityId,
  ClimateAdviceResponse,
  CreateCareLogPayload,
  CreatePotPayload,
  GardenPot,
  LocationContextResponse,
  OptimizePlanRequest,
  OptimizePlanResponse,
  PlanRequestPayload,
  PlanResponseData,
  PlanStatus,
  PriceBenchmark,
  SavedPlanRecord,
  Season,
  SendOtpResponse,
  TerraceLayout,
  UpdatePotPayload,
  WorkedExample,
} from '../types/garden';

const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
if (!RAW_API_BASE_URL && import.meta.env.PROD) {
  throw new Error('VITE_API_BASE_URL must be configured in production builds.');
}
const API_BASE_URL = RAW_API_BASE_URL || 'http://localhost:8000';

export interface HealthStatus {
  status: string;
}

export interface PlantQueryFilters {
  sun?: 'full' | 'partial';
  tag?: string;
  max_bag?: number;
  season?: Season;
  difficulty?: 'Easy' | 'Moderate';
}

async function extractErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as {
      detail?: string | Array<{ msg?: string }>;
    };
    if (typeof body?.detail === 'string' && body.detail) return body.detail;
    if (Array.isArray(body?.detail) && body.detail[0]?.msg) return body.detail[0].msg;
  } catch {
    // ignore JSON parse failure
  }
  return fallback;
}

async function requestJson<T>(
  path: string,
  fallbackError: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('terracemaali:unauthorized'));
    }
    throw new Error(
      await extractErrorMessage(response, `${fallbackError} (${response.status})`)
    );
  }
  return (await response.json()) as T;
}

function postJson<T>(path: string, payload: unknown, fallbackError: string): Promise<T> {
  return requestJson<T>(path, fallbackError, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function fetchHealth(): Promise<HealthStatus> {
  return requestJson<HealthStatus>('/api/health', 'Health check failed');
}

export function fetchPlants(filters?: PlantQueryFilters): Promise<ApiPlant[]> {
  const params = new URLSearchParams();
  if (filters?.sun) params.set('sun', filters.sun);
  if (filters?.tag) params.set('tag', filters.tag);
  if (filters?.max_bag !== undefined) params.set('max_bag', String(filters.max_bag));
  if (filters?.season) params.set('season', filters.season);
  if (filters?.difficulty) params.set('difficulty', filters.difficulty);

  const query = params.toString();
  return requestJson<ApiPlant[]>(
    `/api/plants${query ? `?${query}` : ''}`,
    'Failed to fetch plants'
  );
}

export function fetchContainers(): Promise<ApiContainer[]> {
  return requestJson<ApiContainer[]>('/api/containers', 'Failed to fetch containers');
}

export function fetchBasicsCards(topic?: string): Promise<BasicsResponse> {
  const params = new URLSearchParams();
  if (topic && topic !== 'all') {
    params.set('topic', topic);
  }
  const query = params.toString();
  return requestJson<BasicsResponse>(
    `/api/basics${query ? `?${query}` : ''}`,
    'Failed to fetch basics cards'
  );
}

export function fetchPriceBenchmarks(): Promise<PriceBenchmark[]> {
  return requestJson<PriceBenchmark[]>(
    '/api/price-benchmarks',
    'Failed to fetch price benchmarks'
  );
}

export function fetchWorkedExamples(): Promise<WorkedExample[]> {
  return requestJson<WorkedExample[]>(
    '/api/worked-examples',
    'Failed to fetch worked examples'
  );
}

export function fetchCareSymptoms(): Promise<CareSymptom[]> {
  return requestJson<CareSymptom[]>('/api/care/symptoms', 'Failed to fetch care symptoms');
}

export function diagnosePlantCare(
  payload: CareDiagnosePayload
): Promise<CareDiagnoseResponse> {
  return postJson<CareDiagnoseResponse>(
    '/api/care/diagnose',
    payload,
    'Care diagnosis failed'
  );
}

export function calculatePlan(
  payload: PlanRequestPayload
): Promise<PlanResponseData> {
  return postJson<PlanResponseData>(
    '/api/calculate-plan',
    payload,
    'Plan calculation failed'
  );
}

export function fetchCities(): Promise<CityClimateProfile[]> {
  return requestJson<CityClimateProfile[]>(
    '/api/intelligence/cities',
    'Failed to load cities'
  );
}

export function fetchClimateAdvice(
  city: CityId,
  season: Season,
  plantIds: string[]
): Promise<ClimateAdviceResponse> {
  return postJson<ClimateAdviceResponse>(
    '/api/intelligence/climate-advice',
    { city, season, plant_ids: plantIds },
    'Failed to load climate advice'
  );
}

export function optimizeGardenPlan(
  payload: OptimizePlanRequest
): Promise<OptimizePlanResponse> {
  return postJson<OptimizePlanResponse>(
    '/api/intelligence/optimize-plan',
    payload,
    'Failed to optimize plan'
  );
}

export function fetchLocationContext(params: {
  city?: CityId;
  lat?: number;
  lon?: number;
}): Promise<LocationContextResponse> {
  const qs = new URLSearchParams();
  if (params.city) qs.set('city', params.city);
  if (params.lat !== undefined && params.lon !== undefined) {
    qs.set('lat', String(params.lat));
    qs.set('lon', String(params.lon));
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return requestJson<LocationContextResponse>(
    `/api/intelligence/location-context${suffix}`,
    'Failed to load location context'
  );
}

export function sendOtp(email: string): Promise<SendOtpResponse> {
  return postJson<SendOtpResponse>('/auth/send-otp', { email }, 'Failed to send OTP');
}

export function verifyOtp(email: string, otp: string): Promise<AuthResponse> {
  return postJson<AuthResponse>(
    '/auth/verify-otp',
    { email, otp },
    'OTP verification failed'
  );
}

export function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  return postJson<AuthResponse>(
    '/auth/google',
    { id_token: idToken },
    'Google Sign-In failed'
  );
}

export function fetchGardenPots(token: string): Promise<GardenPot[]> {
  return requestJson<GardenPot[]>('/api/garden/pots', 'Failed to load your pots', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function createGardenPot(token: string, payload: CreatePotPayload): Promise<GardenPot> {
  return requestJson<GardenPot>('/api/garden/pots', 'Failed to add pot', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export function updateGardenPot(
  token: string,
  potId: string,
  payload: UpdatePotPayload
): Promise<GardenPot> {
  return requestJson<GardenPot>(`/api/garden/pots/${potId}`, 'Failed to update pot', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteGardenPot(token: string, potId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/garden/pots/${potId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, `Failed to delete pot (${response.status})`)
    );
  }
}

export function logPotCare(
  token: string,
  potId: string,
  payload: CreateCareLogPayload
): Promise<GardenPot> {
  return requestJson<GardenPot>(`/api/garden/pots/${potId}/logs`, 'Failed to log care action', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export function logBatchCare(
  token: string,
  payload: BatchCarePayload
): Promise<GardenPot[]> {
  return requestJson<GardenPot[]>('/api/garden/care/batch', 'Failed to log batch care', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

interface ApiSavedPlanItem {
  id: string;
  saved_at: string;
  user_email: string;
  status?: PlanStatus;
  start_mode: SavedPlanRecord['startMode'];
  budget_tier: SavedPlanRecord['budgetTier'];
  sunlight_band: SavedPlanRecord['sunlightBand'];
  selected_plants: Record<string, number>;
  pot_overrides?: Record<string, string>;
  layout?: TerraceLayout;
  plan_payload: SavedPlanRecord['plan'];
}

function mapApiSavedPlan(item: ApiSavedPlanItem): SavedPlanRecord {
  return {
    id: item.id,
    savedAt: item.saved_at,
    userEmail: item.user_email,
    status: item.status ?? 'draft',
    startMode: item.start_mode,
    budgetTier: item.budget_tier,
    sunlightBand: item.sunlight_band,
    selectedPlants: item.selected_plants,
    potOverrides: item.pot_overrides,
    layout: item.layout,
    plan: item.plan_payload,
  };
}

export async function fetchSavedPlans(token: string): Promise<SavedPlanRecord[]> {
  const rows = await requestJson<ApiSavedPlanItem[]>(
    '/api/garden/plans',
    'Failed to load saved plans',
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return rows.map(mapApiSavedPlan);
}

export async function createSavedPlan(
  token: string,
  record: Omit<SavedPlanRecord, 'id' | 'savedAt' | 'userEmail'>
): Promise<SavedPlanRecord> {
  const created = await requestJson<ApiSavedPlanItem>(
    '/api/garden/plans',
    'Failed to save plan',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status: record.status ?? 'draft',
        start_mode: record.startMode,
        budget_tier: record.budgetTier,
        sunlight_band: record.sunlightBand,
        selected_plants: record.selectedPlants,
        pot_overrides: record.potOverrides ?? {},
        layout: record.layout ?? {},
        plan_payload: record.plan,
      }),
    }
  );
  return mapApiSavedPlan(created);
}

export async function updateSavedPlan(
  token: string,
  planId: string,
  patch: Partial<Omit<SavedPlanRecord, 'id' | 'savedAt' | 'userEmail'>>
): Promise<SavedPlanRecord> {
  const updated = await requestJson<ApiSavedPlanItem>(
    `/api/garden/plans/${planId}`,
    'Failed to update saved plan',
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.startMode !== undefined ? { start_mode: patch.startMode } : {}),
        ...(patch.budgetTier !== undefined ? { budget_tier: patch.budgetTier } : {}),
        ...(patch.sunlightBand !== undefined ? { sunlight_band: patch.sunlightBand } : {}),
        ...(patch.selectedPlants !== undefined ? { selected_plants: patch.selectedPlants } : {}),
        ...(patch.potOverrides !== undefined ? { pot_overrides: patch.potOverrides } : {}),
        ...(patch.layout !== undefined ? { layout: patch.layout } : {}),
        ...(patch.plan !== undefined ? { plan_payload: patch.plan } : {}),
      }),
    }
  );
  return mapApiSavedPlan(updated);
}

export async function activateSavedPlan(
  token: string,
  planId: string
): Promise<ActivatePlanResponse> {
  const res = await requestJson<{
    plan: ApiSavedPlanItem;
    pots: GardenPot[];
    created_count: number;
  }>(`/api/garden/plans/${planId}/activate`, 'Failed to activate terrace plan', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    plan: mapApiSavedPlan(res.plan),
    pots: res.pots,
    created_count: res.created_count,
  };
}

export async function deleteSavedPlanApi(token: string, planId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/garden/plans/${planId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, `Failed to delete saved plan (${response.status})`)
    );
  }
}

export async function fetchUserProgress<T extends Record<string, unknown>>(
  token: string,
  progressKey: string
): Promise<T> {
  const res = await requestJson<{ data: T }>(
    `/api/garden/progress/${encodeURIComponent(progressKey)}`,
    'Failed to load progress',
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

export async function saveUserProgress<T extends Record<string, unknown>>(
  token: string,
  progressKey: string,
  data: T
): Promise<T> {
  const res = await requestJson<{ data: T }>(
    `/api/garden/progress/${encodeURIComponent(progressKey)}`,
    'Failed to save progress',
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ data }),
    }
  );
  return res.data;
}

export { API_BASE_URL };
