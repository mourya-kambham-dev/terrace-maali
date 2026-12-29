export type AppPage = 'landing' | 'login' | 'setup' | 'picker' | 'result';

export type StartMode = 'scratch' | 'existing';

export type BudgetTier = 'starter' | 'balanced' | 'full';

export type SunlightBand = 'full' | 'partial' | 'shade';

export type Season = 'summer' | 'monsoon' | 'winter';

export interface SeasonalGuidance {
  season: Season;
  headline: string;
  watering_adjustment: string;
  shielding_or_drainage: string;
  crop_note: string;
}

export interface PostHarvestRecharge {
  headline: string;
  steps: string[];
  reuse_note: string;
}

export type SunType = 'full-sun' | 'partial-shade';

export type PlantFilter =
  | 'all'
  | 'this-season'
  | 'fits-sun'
  | 'full-sun'
  | 'partial-shade'
  | 'tough'
  | 'small-bags';

export type PlantId = string;

export interface LocalizedText {
  en: string;
}

export interface ApiPlant {
  id: string;
  name: LocalizedText;
  botanical_name?: string;
  sun: 'full' | 'partial';
  sunlight_hours: string;
  min_bag_size: number;
  recommended_container_id: string;
  days_to_harvest?: string;
  watering_cadence?: string;
  spacing_note?: string;
  difficulty?: 'Easy' | 'Moderate';
  companions?: string[];
  best_seasons?: Season[];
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

export interface UnitCostOverrides {
  garden_soil_inr_per_kg?: number;
  cocopeat_inr_per_kg?: number;
  vermicompost_inr_per_kg?: number;
  neem_cake_inr_per_g?: number;
}

export interface PlanRequestPayload {
  mode: 'scratch' | 'existing_pots';
  plants: { plant_id: string; count: number; container_id?: string }[];
  budget_tier: BudgetTier;
  sunlight_hours_band?: SunlightBand;
  season?: Season;
  unit_costs?: UnitCostOverrides;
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

export interface ContainerWarning {
  id: string;
  plant_id: string;
  chosen_container_id: string;
  recommended_container_id: string;
  message: LocalizedText;
}

export interface PlanAssumptions {
  garden_soil_inr_per_kg: number;
  cocopeat_inr_per_kg: number;
  vermicompost_inr_per_kg: number;
  neem_cake_inr_per_g: number;
  soil_density_kg_per_l: number;
  cocopeat_expanded_l_per_5kg: number;
  vermicompost_density_kg_per_l: number;
  sources: string[];
}

export interface TerraceLoadSummary {
  total_footprint_sqft: number;
  wet_weight_kg: number;
  load_kg_per_sqft: number;
  safety_level: 'light' | 'moderate' | 'heavy';
  advisory: LocalizedText;
}

export interface ShoppingPackItem {
  item: string;
  needed_label: string;
  pack_size_label: string;
  packs_to_buy: number;
  total_bought_label: string;
  leftover_note: string;
}

export interface CompanionSuggestion {
  companion_name: string;
  companion_plant_id?: string | null;
  status: 'already_paired' | 'recommended';
  pairs_with: string[];
  benefit: string;
}

export interface TimelineMilestone {
  window: string;
  title: string;
  tasks: string[];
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
  terrace_load?: TerraceLoadSummary;
  shopping_list?: ShoppingPackItem[];
  companion_suggestions?: CompanionSuggestion[];
  care_timeline?: TimelineMilestone[];
  math_breakdown: MathBreakdown;
  buying_specs: BuyingSpec[];
  sunlight_warnings: SunlightWarning[];
  container_warnings?: ContainerWarning[];
  assumptions?: PlanAssumptions;
  seasonal_guidance?: SeasonalGuidance;
  post_harvest_recharge?: PostHarvestRecharge;
}

export type GrowthStage = 'seedling' | 'vegetative' | 'flowering' | 'fruiting';

export interface CareSymptom {
  id: string;
  symptom_title: LocalizedText;
  short_label: LocalizedText;
  applies_to_tags: string[];
  likely_causes: string[];
  five_sec_check: LocalizedText;
  immediate_fix_steps: string[];
  what_not_to_do: LocalizedText;
  expected_recovery_window: string;
  source_basis: string;
}

export interface CareStageGuidance {
  stage: GrowthStage;
  watering_rule: string;
  feeding_rule: string;
  watchout: string;
}

export interface CareDiagnosePayload {
  plant_id: string;
  stage: GrowthStage;
  container_id?: string;
  sunlight_hours_band: SunlightBand;
  season?: Season;
  symptom_id?: string;
}

export interface CareDiagnoseResponse {
  plant: ApiPlant;
  stage_guidance: CareStageGuidance;
  pot_check: ContainerWarning | null;
  sunlight_check: SunlightWarning | null;
  matched_symptom: CareSymptom | null;
  plant_specific_tip: LocalizedText;
  verification_note: string;
  seasonal_guidance?: SeasonalGuidance;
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

export type PlanStatus = 'draft' | 'shopping' | 'active' | 'archived';

export interface TerracePlacement {
  plant_id: string;
  container_id: string;
  sunlight_band: SunlightBand;
  x_pct: number;
  y_pct: number;
}

export interface TerraceLayout {
  size: 'balcony' | 'medium' | 'terrace';
  shade_edge: 'open' | 'top' | 'left';
  placements: TerracePlacement[];
}

export interface SavedPlanRecord {
  id: string;
  savedAt: string;
  userEmail: string;
  status?: PlanStatus;
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  selectedPlants: Record<PlantId, number>;
  potOverrides?: Record<PlantId, string>;
  layout?: TerraceLayout;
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

export interface PriceCheckLink {
  site: string;
  label: string;
  url: string;
}

export interface PriceBenchmark {
  id: string;
  category: 'container' | 'material' | 'tools' | 'benchmark';
  container_id?: string | null;
  label: string;
  unit_label: string;
  assumed_inr: number;
  typical_range_inr: [number, number];
  last_checked: string;
  verification_note: string;
  check_links: PriceCheckLink[];
}

export interface ExampleTimelineStep {
  day: string;
  title: string;
  detail: string;
}

export interface ExampleHiccupFix {
  day: string;
  issue: string;
  resolution: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  city_context: string;
  mode: 'scratch' | 'existing_pots';
  budget_tier: BudgetTier;
  sunlight_hours_band: SunlightBand;
  plants: { plant_id: string; count: number; container_id?: string }[];
  premixed_benchmark_inr: number;
  outcome_summary: string;
  hiccup_and_fix: ExampleHiccupFix;
  timeline: ExampleTimelineStep[];
  computed_plan: PlanResponseData;
}

export type CityId =
  | 'bengaluru'
  | 'delhi'
  | 'mumbai'
  | 'chennai'
  | 'hyderabad'
  | 'pune'
  | 'kolkata';

export interface CityClimateProfile {
  id: CityId;
  name: string;
  climate_zone: string;
  peak_summer_c: number;
  monsoon_intensity: 'light' | 'moderate' | 'heavy';
  summary: string;
}

export interface CropSuitabilityAlert {
  plant_id: string;
  plant_name: string;
  status: 'thrives' | 'caution' | 'avoid';
  message: string;
}

export interface ClimateAdviceResponse {
  city: CityClimateProfile;
  season: Season;
  alert_mode: 'normal' | 'monsoon_shield' | 'heatwave_alert' | 'winter_sweet_spot';
  mode_title: string;
  soil_mix_tweak: string;
  watering_rule: string;
  action_checklist: string[];
  crop_alerts: CropSuitabilityAlert[];
}

export type OptimizeGoal = 'quick_harvest' | 'max_variety' | 'low_effort';

export interface OptimizePlanRequest {
  budget_inr: number;
  area_sqft: number;
  weekly_minutes: number;
  sunlight_hours_band: SunlightBand;
  season: Season;
  city?: CityId;
  goal: OptimizeGoal;
  preferred_plant_ids?: string[];
  preferred_tags?: string[];
  max_bags?: number;
}

export interface OptimizedPlantPick {
  plant_id: string;
  plant_name: string;
  count: number;
  container_id: string;
  estimated_cost_inr: number;
  footprint_sqft: number;
  days_to_harvest: string;
  reason: string;
}

export interface OptimizePlanResponse {
  picks: OptimizedPlantPick[];
  estimated_total_inr: number;
  total_footprint_sqft: number;
  first_harvest_days: number;
  summary: string;
}

export interface LocationContextResponse {
  city: CityId;
  city_name: string;
  season: Season;
  month: number;
  climate_zone: string;
  typical_temp_c: string;
  season_reason: string;
  detected_from_coords: boolean;
}

export type PotStage = 'seedling' | 'vegetative' | 'flowering' | 'fruiting' | 'harvested';
export type CareAction = 'watered' | 'fertilized' | 'neem_spray' | 'pruned' | 'harvested';

export interface CareLogItem {
  id: string;
  action: CareAction | string;
  notes?: string | null;
  logged_at: string;
}

export interface GardenPot {
  id: string;
  plan_id?: string | null;
  plant_id: string;
  plant_name: string;
  container_id: string;
  sunlight_band?: SunlightBand | string;
  x_pct?: number | null;
  y_pct?: number | null;
  nickname?: string | null;
  planted_at: string;
  days_since_planted: number;
  stage: PotStage | string;
  notes?: string | null;
  harvest_window: string;
  last_watered_at?: string | null;
  days_since_watered?: number | null;
  next_action: string;
  needs_attention: boolean;
  recent_logs: CareLogItem[];
}

export interface CreatePotPayload {
  plant_id: string;
  container_id: string;
  plan_id?: string;
  sunlight_band?: SunlightBand;
  x_pct?: number;
  y_pct?: number;
  nickname?: string;
  planted_at?: string;
  stage?: PotStage;
  notes?: string;
}

export interface UpdatePotPayload {
  nickname?: string;
  stage?: PotStage;
  sunlight_band?: SunlightBand;
  x_pct?: number;
  y_pct?: number;
  notes?: string;
}

export interface CreateCareLogPayload {
  action: CareAction;
  notes?: string;
}

export interface BatchCarePayload {
  pot_ids: string[];
  action: CareAction;
  notes?: string;
}

export interface ActivatePlanResponse {
  plan: SavedPlanRecord;
  pots: GardenPot[];
  created_count: number;
}
