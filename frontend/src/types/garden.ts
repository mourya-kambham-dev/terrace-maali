export type AppPage = 'landing' | 'login' | 'setup' | 'picker' | 'result';

export type StartMode = 'scratch' | 'existing';

export type BudgetTier = 'starter' | 'balanced' | 'full';

export type SunlightBand = 'full' | 'partial' | 'shade';

export type SunType = 'full-sun' | 'partial-shade';

export type PlantFilter = 'all' | 'full-sun' | 'partial-shade' | 'tough' | 'small-bags';

export type PlantId = string;

export interface LocalizedText {
  en: string;
}

export interface ApiPlant {
  id: string;
  name: LocalizedText;
  sun: 'full' | 'partial';
  sunlight_hours: string;
  min_bag_size: number;
  recommended_container_id: string;
  tags: string[];
  tip: LocalizedText;
}

export interface ApiContainer {
  id: string;
  label: LocalizedText;
  size_inches: number;
  height_inches: number;
  volume_liters: number;
  price_inr: number;
}

export interface PlanRequestPayload {
  mode: 'scratch' | 'existing_pots';
  plants: { plant_id: string; count: number; container_id?: string }[];
  budget_tier: BudgetTier;
  sunlight_hours_band?: SunlightBand;
}

export interface ContainerSummary {
  container_id: string;
  label: LocalizedText;
  count: number;
  unit_price_inr: number;
  total_price_inr: number;
  total_volume_liters: number;
}

export interface SoilMixBreakdown {
  total_volume_liters: number;
  garden_soil_kg: number;
  cocopeat_kg: number;
  vermicompost_kg: number;
  neem_cake_g: number;
}

export interface CostBreakdown {
  containers_inr: number;
  garden_soil_inr: number;
  cocopeat_inr: number;
  vermicompost_inr: number;
  neem_cake_inr: number;
  tier_extras_inr: number;
  total_inr: number;
}

export interface BudgetTierComparison {
  tier: BudgetTier;
  extras_description: LocalizedText;
  extras_inr: number;
  total_inr: number;
}

export interface WarningTip {
  id: string;
  category: 'soil_tip' | 'buying_trap' | 'container_tip';
  trigger: 'always' | 'large_bag_15_plus' | 'scratch' | 'existing_pots';
  title: LocalizedText;
  message: LocalizedText;
}

export interface BagVolumeDetail {
  container_id: string;
  label: LocalizedText;
  count: number;
  volume_per_bag_liters: number;
  total_volume_liters: number;
}

export interface MathBreakdown {
  total_volume_liters: number;
  per_bag_volumes: BagVolumeDetail[];
  explanation: LocalizedText;
}

export interface BuyingSpec {
  id: string;
  title: LocalizedText;
  detail: LocalizedText;
}

export interface SunlightWarning {
  id: string;
  plant_ids: string[];
  message: LocalizedText;
}

export interface PlanResponseData {
  mode: 'scratch' | 'existing_pots';
  budget_tier: BudgetTier;
  total_pots: number;
  containers: ContainerSummary[];
  soil_mix: SoilMixBreakdown;
  cost_breakdown: CostBreakdown;
  budget_comparison: BudgetTierComparison[];
  tips: WarningTip[];
  wet_weight_kg: number;
  slab_safety_note: LocalizedText;
  math_breakdown: MathBreakdown;
  buying_specs: BuyingSpec[];
  sunlight_warnings: SunlightWarning[];
}

export interface GardenState {
  startMode: StartMode;
  budgetTier: BudgetTier;
  selectedPlants: Record<PlantId, number>;
}

export interface AuthUser {
  email: string;
  name: string;
  preferred_lang: string;
  provider: 'email_otp' | 'google';
}

export interface AuthResponse {
  access_token: string;
  token_type: 'bearer';
  user: AuthUser;
}

export interface SendOtpResponse {
  message: string;
  expires_in_minutes: number;
}

export interface SavedPlanRecord {
  id: string;
  savedAt: string;
  userEmail: string;
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  selectedPlants: Record<PlantId, number>;
  potOverrides?: Record<PlantId, string>;
  plan: PlanResponseData;
}

export type BasicsTopic =
  | 'soil'
  | 'sun'
  | 'containers'
  | 'watering'
  | 'pests'
  | 'buying';

export interface BasicsCard {
  id: string;
  topic: BasicsTopic;
  title: LocalizedText;
  summary: LocalizedText;
  action_tip: LocalizedText;
  read_time_sec: number;
}

export interface BasicsResponse {
  total: number;
  cards: BasicsCard[];
}
