import {
  calculatePlanLocally,
  diagnoseCareLocally,
  FALLBACK_CARE_SYMPTOMS,
  FALLBACK_CONTAINERS,
  FALLBACK_PLANTS,
  FALLBACK_PRICE_BENCHMARKS,
  FALLBACK_WORKED_EXAMPLES,
  getFallbackBasics,
} from '../data/fallbackCatalog';
import {
  ApiContainer,
  ApiPlant,
  AuthResponse,
  BasicsResponse,
  CareDiagnosePayload,
  CareDiagnoseResponse,
  CareSymptom,
  PlanRequestPayload,
  PlanResponseData,
  PriceBenchmark,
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
}

export async function fetchHealth(): Promise<HealthStatus> {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json() as Promise<HealthStatus>;
}

export async function fetchPlants(filters?: PlantQueryFilters): Promise<ApiPlant[]> {
  const params = new URLSearchParams();
  if (filters?.sun) params.set('sun', filters.sun);
  if (filters?.tag) params.set('tag', filters.tag);
  if (filters?.max_bag !== undefined) params.set('max_bag', String(filters.max_bag));

  const query = params.toString();
  const url = `${API_BASE_URL}/api/plants${query ? `?${query}` : ''}`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch plants (${response.status})`);
    }
    return (await response.json()) as ApiPlant[];
  } catch {
    return FALLBACK_PLANTS.filter((p) => {
      if (filters?.sun && p.sun !== filters.sun) return false;
      if (filters?.tag && !p.tags.some((t) => t.toLowerCase() === filters.tag!.toLowerCase())) {
        return false;
      }
      if (filters?.max_bag !== undefined && p.min_bag_size > filters.max_bag) return false;
      return true;
    });
  }
}

export async function fetchContainers(): Promise<ApiContainer[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/containers`);
    if (!response.ok) {
      throw new Error(`Failed to fetch containers (${response.status})`);
    }
    return (await response.json()) as ApiContainer[];
  } catch {
    return FALLBACK_CONTAINERS;
  }
}

export async function fetchBasicsCards(topic?: string): Promise<BasicsResponse> {
  const params = new URLSearchParams();
  if (topic && topic !== 'all') {
    params.set('topic', topic);
  }
  const query = params.toString();
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/basics${query ? `?${query}` : ''}`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch basics cards (${response.status})`);
    }
    return (await response.json()) as BasicsResponse;
  } catch {
    return getFallbackBasics(topic);
  }
}

export async function fetchPriceBenchmarks(): Promise<PriceBenchmark[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/price-benchmarks`);
    if (!response.ok) {
      throw new Error(`Failed to fetch price benchmarks (${response.status})`);
    }
    return (await response.json()) as PriceBenchmark[];
  } catch {
    return FALLBACK_PRICE_BENCHMARKS;
  }
}

export async function fetchWorkedExamples(): Promise<WorkedExample[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/worked-examples`);
    if (!response.ok) {
      throw new Error(`Failed to fetch worked examples (${response.status})`);
    }
    return (await response.json()) as WorkedExample[];
  } catch {
    return FALLBACK_WORKED_EXAMPLES;
  }
}

export async function fetchCareSymptoms(): Promise<CareSymptom[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/care/symptoms`);
    if (!response.ok) {
      throw new Error(`Failed to fetch care symptoms (${response.status})`);
    }
    return (await response.json()) as CareSymptom[];
  } catch {
    return FALLBACK_CARE_SYMPTOMS;
  }
}

export async function diagnosePlantCare(
  payload: CareDiagnosePayload
): Promise<CareDiagnoseResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/care/diagnose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        throw new Error(
          await extractErrorMessage(response, `Care diagnosis failed (${response.status})`)
        );
      }
      throw new Error(`Care diagnosis failed (${response.status})`);
    }
    return (await response.json()) as CareDiagnoseResponse;
  } catch (err) {
    if (err instanceof TypeError || (err instanceof Error && err.message.includes('5'))) {
      return diagnoseCareLocally(payload);
    }
    if (err instanceof Error && err.message.includes('Failed to fetch')) {
      return diagnoseCareLocally(payload);
    }
    return diagnoseCareLocally(payload);
  }
}

export async function calculatePlan(
  payload: PlanRequestPayload
): Promise<PlanResponseData> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/calculate-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        throw new Error(
          await extractErrorMessage(response, `Plan calculation failed (${response.status})`)
        );
      }
      throw new Error(`Plan calculation failed (${response.status})`);
    }
    return (await response.json()) as PlanResponseData;
  } catch (err) {
    if (err instanceof Error && err.message.includes('422')) {
      throw err;
    }
    return calculatePlanLocally(payload);
  }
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

export async function sendOtp(email: string): Promise<SendOtpResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, `Failed to send OTP (${response.status})`)
    );
  }
  return response.json() as Promise<SendOtpResponse>;
}

export async function verifyOtp(email: string, otp: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp }),
  });
  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, `OTP verification failed (${response.status})`)
    );
  }
  return response.json() as Promise<AuthResponse>;
}

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_token: idToken }),
  });
  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, `Google Sign-In failed (${response.status})`)
    );
  }
  return response.json() as Promise<AuthResponse>;
}

export { API_BASE_URL };
