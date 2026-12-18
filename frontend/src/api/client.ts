import {
  ApiContainer,
  ApiPlant,
  AuthResponse,
  BasicsResponse,
  CareDiagnosePayload,
  CareDiagnoseResponse,
  CareSymptom,
  CityClimateProfile,
  CityId,
  ClimateAdviceResponse,
  OptimizePlanRequest,
  OptimizePlanResponse,
  PlanRequestPayload,
  PlanResponseData,
  PriceBenchmark,
  Season,
  SendOtpResponse,
  WorkedExample,
} from '../types/garden';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:8000';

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

export { API_BASE_URL };
