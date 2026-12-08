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
    sun: Literal["full", "partial"]
    sunlight_hours: str
    min_bag_size: int = Field(..., ge=6, le=36)
    recommended_container_id: str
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


class PlantSelection(BaseModel):
    """Selected plant ID and pot/bag count requested by the user."""

    plant_id: str = Field(..., min_length=1)
    count: int = Field(..., ge=1, le=50)


class PlanRequest(BaseModel):
    """Request payload for terrace garden plan calculation."""

    mode: Literal["scratch", "existing_pots"] = "scratch"
    plants: list[PlantSelection] = Field(..., min_length=1)
    budget_tier: Optional[Literal["starter", "balanced", "full"]] = "starter"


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
