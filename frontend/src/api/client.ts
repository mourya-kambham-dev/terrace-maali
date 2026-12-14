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
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch plants (${response.status})`);
  }
  return response.json() as Promise<ApiPlant[]>;
}

export async function fetchContainers(): Promise<ApiContainer[]> {
  const response = await fetch(`${API_BASE_URL}/api/containers`);
  if (!response.ok) {
    throw new Error(`Failed to fetch containers (${response.status})`);
  }
  return response.json() as Promise<ApiContainer[]>;
}

export async function fetchBasicsCards(topic?: string): Promise<BasicsResponse> {
  const params = new URLSearchParams();
  if (topic && topic !== 'all') {
    params.set('topic', topic);
  }
  const query = params.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/basics${query ? `?${query}` : ''}`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch basics cards (${response.status})`);
  }
  return response.json() as Promise<BasicsResponse>;
}

export async function fetchPriceBenchmarks(): Promise<PriceBenchmark[]> {
  const response = await fetch(`${API_BASE_URL}/api/price-benchmarks`);
  if (!response.ok) {
    throw new Error(`Failed to fetch price benchmarks (${response.status})`);
  }
  return response.json() as Promise<PriceBenchmark[]>;
}

export async function fetchWorkedExamples(): Promise<WorkedExample[]> {
  const response = await fetch(`${API_BASE_URL}/api/worked-examples`);
  if (!response.ok) {
    throw new Error(`Failed to fetch worked examples (${response.status})`);
  }
  return response.json() as Promise<WorkedExample[]>;
}

export async function fetchCareSymptoms(): Promise<CareSymptom[]> {
  const response = await fetch(`${API_BASE_URL}/api/care/symptoms`);
  if (!response.ok) {
    throw new Error(`Failed to fetch care symptoms (${response.status})`);
  }
  return response.json() as Promise<CareSymptom[]>;
}

export async function diagnosePlantCare(
  payload: CareDiagnosePayload
): Promise<CareDiagnoseResponse> {
  const response = await fetch(`${API_BASE_URL}/api/care/diagnose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, `Care diagnosis failed (${response.status})`)
    );
  }
  return response.json() as Promise<CareDiagnoseResponse>;
}

export async function calculatePlan(
  payload: PlanRequestPayload
): Promise<PlanResponseData> {
  const response = await fetch(`${API_BASE_URL}/api/calculate-plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, `Plan calculation failed (${response.status})`)
    );
  }
  return response.json() as Promise<PlanResponseData>;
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
