from typing import Literal, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Health check response payload."""

    status: Literal["ok"] = "ok"


class LocalizedText(BaseModel):
    """Multilingual text container (AWS-ready for V2 Telugu expansion)."""

    en: str


class Plant(BaseModel):
    """Terrace plant catalog entry."""

    id: str
    name: LocalizedText
    botanical_name: Optional[str] = None
    sun: Literal["full", "partial"]
    sunlight_hours: str
    min_bag_size: int = Field(..., ge=6, le=36)
    recommended_container_id: str
    days_to_harvest: Optional[str] = None
    watering_cadence: Optional[str] = None
    spacing_note: Optional[str] = None
    difficulty: Optional[Literal["Easy", "Moderate"]] = "Easy"
    companions: list[str] = Field(default_factory=list)
    best_seasons: list[Literal["summer", "monsoon", "winter"]] = Field(
        default_factory=lambda: ["summer", "monsoon", "winter"]
    )
    tags: list[str] = Field(default_factory=list)
    tip: LocalizedText


class Container(BaseModel):
    """Standard Indian HDPE grow-bag specification."""

    id: str
    label: LocalizedText
    size_inches: int = Field(..., ge=6, le=36)
    height_inches: int = Field(..., ge=6, le=36)
    volume_liters: float = Field(..., gt=0)
    price_inr: int = Field(..., ge=0)


class WarningTip(BaseModel):
    """Review-backed beginner buying trap or soil tip."""

    id: str
    category: Literal["soil_tip", "buying_trap", "container_tip"]
    trigger: Literal["always", "large_bag_15_plus", "scratch", "existing_pots"]
    title: LocalizedText
    message: LocalizedText


class BasicsCard(BaseModel):
    """Bite-sized gardening fundamental card (AWS-ready localized text)."""

    id: str
    topic: Literal["soil", "sun", "containers", "watering", "pests", "buying"]
    title: LocalizedText
    summary: LocalizedText
    action_tip: LocalizedText
    read_time_sec: int = Field(..., ge=5, le=300)


class BasicsResponse(BaseModel):
    """Response payload for GET /api/basics."""

    total: int = Field(..., ge=0)
    cards: list[BasicsCard]


class PlantSelection(BaseModel):
    """Selected plant ID, pot/bag count, and optional container size override."""

    plant_id: str = Field(..., min_length=1)
    count: int = Field(..., ge=1, le=50)
    container_id: Optional[str] = Field(default=None, min_length=1)


class UnitCostOverrides(BaseModel):
    """Optional local nursery unit rates (stored in INR base) so users can customize pricing."""

    garden_soil_inr_per_kg: Optional[float] = Field(default=None, ge=1, le=2000)
    cocopeat_inr_per_kg: Optional[float] = Field(default=None, ge=1, le=2000)
    vermicompost_inr_per_kg: Optional[float] = Field(default=None, ge=1, le=2000)
    neem_cake_inr_per_g: Optional[float] = Field(default=None, ge=0.01, le=5)


BudgetTier = Literal["starter", "balanced", "full"]
Season = Literal["summer", "monsoon", "winter"]


class SeasonalGuidance(BaseModel):
    """Season-specific watering, shielding/drainage, and crop care rules."""

    season: Season
    headline: str
    watering_adjustment: str
    shielding_or_drainage: str
    crop_note: str


class PostHarvestRecharge(BaseModel):
    """Post-harvest soil solarization, recharge, and crop-rotation guide."""

    headline: str
    steps: list[str]
    reuse_note: str


class PlanRequest(BaseModel):
    """Request payload for terrace garden plan calculation."""

    mode: Literal["scratch", "existing_pots"] = "scratch"
    plants: list[PlantSelection] = Field(..., min_length=1)
    budget_tier: Optional[Literal["starter", "balanced", "full"]] = "starter"
    sunlight_hours_band: Literal["full", "partial", "shade"] = "full"
    season: Season = "summer"
    unit_costs: Optional[UnitCostOverrides] = None


class ContainerSummary(BaseModel):
    """Aggregated grow-bag requirement for a container size."""

    container_id: str
    label: LocalizedText
    count: int = Field(..., ge=1)
    unit_price_inr: int = Field(..., ge=0)
    total_price_inr: int = Field(..., ge=0)
    total_volume_liters: float = Field(..., ge=0)


class SoilMixBreakdown(BaseModel):
    """40-30-30 lightweight terrace soil mix quantities."""

    total_volume_liters: float = Field(..., ge=0)
    garden_soil_kg: float = Field(..., ge=0)
    cocopeat_kg: float = Field(..., ge=0)
    vermicompost_kg: float = Field(..., ge=0)
    neem_cake_g: float = Field(..., ge=0)


class CostBreakdown(BaseModel):
    """Itemized estimated INR cost breakdown."""

    containers_inr: int = Field(..., ge=0)
    garden_soil_inr: int = Field(..., ge=0)
    cocopeat_inr: int = Field(..., ge=0)
    vermicompost_inr: int = Field(..., ge=0)
    neem_cake_inr: int = Field(..., ge=0)
    tier_extras_inr: int = Field(..., ge=0)
    total_inr: int = Field(..., ge=0)


class BudgetTierComparison(BaseModel):
    """Cost comparison for a given starter budget tier."""

    tier: Literal["starter", "balanced", "full"]
    extras_description: LocalizedText
    extras_inr: int = Field(..., ge=0)
    total_inr: int = Field(..., ge=0)


class BagVolumeDetail(BaseModel):
    """Per-container volume math detail for transparent breakdown."""

    container_id: str
    label: LocalizedText
    count: int = Field(..., ge=1)
    volume_per_bag_liters: float = Field(..., gt=0)
    total_volume_liters: float = Field(..., gt=0)


class MathBreakdown(BaseModel):
    """Transparent volume-to-weight calculation explanation."""

    total_volume_liters: float = Field(..., ge=0)
    per_bag_volumes: list[BagVolumeDetail]
    explanation: LocalizedText


class BuyingSpec(BaseModel):
    """Concrete nursery/online specification check before purchasing."""

    id: str
    title: LocalizedText
    detail: LocalizedText


class SunlightWarning(BaseModel):
    """Smart pushback when selected plants need more sun than terrace receives."""

    id: str
    plant_ids: list[str]
    message: LocalizedText


class ContainerWarning(BaseModel):
    """Honest pushback when a chosen container is smaller than a plant's minimum bag size."""

    id: str
    plant_id: str
    chosen_container_id: str
    recommended_container_id: str
    message: LocalizedText


class PlanAssumptions(BaseModel):
    """Transparent rates, bulk densities, and horticultural sources behind the calculation."""

    garden_soil_inr_per_kg: float
    cocopeat_inr_per_kg: float
    vermicompost_inr_per_kg: float
    neem_cake_inr_per_g: float
    soil_density_kg_per_l: float
    cocopeat_expanded_l_per_5kg: float
    vermicompost_density_kg_per_l: float
    sources: list[str]


class TerraceLoadSummary(BaseModel):
    """Terrace footprint and structural slab/balcony wet-load assessment."""

    total_footprint_sqft: float = Field(..., ge=0)
    wet_weight_kg: float = Field(..., ge=0)
    load_kg_per_sqft: float = Field(..., ge=0)
    safety_level: Literal["light", "moderate", "heavy"]
    advisory: LocalizedText


class ShoppingPackItem(BaseModel):
    """Market-ready pack-size consolidation for raw soil-mix quantities."""

    item: str
    needed_label: str
    pack_size_label: str
    packs_to_buy: int = Field(..., ge=1)
    total_bought_label: str
    leftover_note: str


class CompanionSuggestion(BaseModel):
    """Active companion-planting insight for selected terrace crops."""

    companion_name: str
    companion_plant_id: Optional[str] = None
    status: Literal["already_paired", "recommended"]
    pairs_with: list[str]
    benefit: str


class TimelineMilestone(BaseModel):
    """Week-by-week care and harvest milestone generated for the selected plan."""

    window: str
    title: str
    tasks: list[str]


class PlanResponse(BaseModel):
    """Complete terrace garden soil, container, cost, and tips plan."""

    mode: Literal["scratch", "existing_pots"]
    budget_tier: Literal["starter", "balanced", "full"]
    total_pots: int = Field(..., ge=1)
    containers: list[ContainerSummary]
    soil_mix: SoilMixBreakdown
    cost_breakdown: CostBreakdown
    budget_comparison: list[BudgetTierComparison]
    tips: list[WarningTip]
    wet_weight_kg: float = Field(..., ge=0)
    slab_safety_note: LocalizedText
    terrace_load: TerraceLoadSummary
    shopping_list: list[ShoppingPackItem]
    companion_suggestions: list[CompanionSuggestion]
    care_timeline: list[TimelineMilestone]
    math_breakdown: MathBreakdown
    buying_specs: list[BuyingSpec]
    sunlight_warnings: list[SunlightWarning]
    container_warnings: list[ContainerWarning]
    assumptions: PlanAssumptions
    seasonal_guidance: Optional[SeasonalGuidance] = None
    post_harvest_recharge: Optional[PostHarvestRecharge] = None


GrowthStage = Literal["seedling", "vegetative", "flowering", "fruiting"]


class CareSymptom(BaseModel):
    """Verifiable mid-garden symptom guide with physical check and 48-hour action steps."""

    id: str
    symptom_title: LocalizedText
    short_label: LocalizedText
    applies_to_tags: list[str]
    likely_causes: list[str]
    five_sec_check: LocalizedText
    immediate_fix_steps: list[str]
    what_not_to_do: LocalizedText
    expected_recovery_window: str
    source_basis: str


class CareStageGuidance(BaseModel):
    """Stage-specific care baseline for an active terrace plant."""

    stage: GrowthStage
    watering_rule: str
    feeding_rule: str
    watchout: str


class CareDiagnoseRequest(BaseModel):
    """Request payload for mid-garden plant care & symptom verification."""

    plant_id: str = Field(..., min_length=1)
    stage: GrowthStage = "vegetative"
    container_id: Optional[str] = Field(default=None, min_length=1)
    sunlight_hours_band: Literal["full", "partial", "shade"] = "full"
    season: Season = "summer"
    symptom_id: Optional[str] = Field(default=None, min_length=1)


class CareDiagnoseResponse(BaseModel):
    """Verifiable mid-garden care plan, mismatch checks, and optional symptom diagnosis."""

    plant: Plant
    stage_guidance: CareStageGuidance
    pot_check: Optional[ContainerWarning] = None
    sunlight_check: Optional[SunlightWarning] = None
    matched_symptom: Optional[CareSymptom] = None
    plant_specific_tip: LocalizedText
    verification_note: str
    seasonal_guidance: Optional[SeasonalGuidance] = None


class SendOtpRequest(BaseModel):
    """Request payload to send a 6-digit email OTP."""

    email: str = Field(..., min_length=3, max_length=254)


class SendOtpResponse(BaseModel):
    """Response after dispatching a 6-digit email OTP."""

    message: str
    expires_in_minutes: int


class VerifyOtpRequest(BaseModel):
    """Request payload to verify a 6-digit email OTP."""

    email: str = Field(..., min_length=3, max_length=254)
    otp: str = Field(..., min_length=6, max_length=6, pattern=r"^\d{6}$")


class GoogleAuthRequest(BaseModel):
    """Request payload containing a Google OAuth ID token."""

    id_token: str = Field(..., min_length=10)


class AuthUser(BaseModel):
    """Authenticated user profile returned with session JWT."""

    email: str
    name: str
    preferred_lang: str = "en"
    provider: Literal["email_otp", "google"]


class AuthResponse(BaseModel):
    """Signed JWT session token and user profile."""

    access_token: str
    token_type: Literal["bearer"] = "bearer"
    user: AuthUser


class PriceCheckLink(BaseModel):
    """External website search link where users can verify live retail prices."""

    site: str
    label: str
    url: str


class PriceBenchmark(BaseModel):
    """Market price range, benchmark metadata, and live-check links for a plan line item."""

    id: str
    category: Literal["container", "material", "tools", "benchmark"]
    container_id: Optional[str] = None
    label: str
    unit_label: str
    assumed_inr: float = Field(..., ge=0)
    typical_range_inr: tuple[float, float]
    last_checked: str
    verification_note: str
    check_links: list[PriceCheckLink]


class ExampleTimelineStep(BaseModel):
    """Milestone from Day 1 setup through harvest in a worked terrace example."""

    day: str
    title: str
    detail: str


class ExampleHiccupFix(BaseModel):
    """Real mid-garden hiccup and verified resolution in a worked terrace example."""

    day: str
    issue: str
    resolution: str


class WorkedExample(BaseModel):
    """Real-world worked terrace garden example backed by live PlanResponse calculations."""

    id: str
    title: str
    city_context: str
    mode: Literal["scratch", "existing_pots"]
    budget_tier: Literal["starter", "balanced", "full"]
    sunlight_hours_band: Literal["full", "partial", "shade"]
    plants: list[PlantSelection]
    premixed_benchmark_inr: int = Field(..., ge=0)
    outcome_summary: str
    hiccup_and_fix: ExampleHiccupFix
    timeline: list[ExampleTimelineStep]
    computed_plan: PlanResponse
