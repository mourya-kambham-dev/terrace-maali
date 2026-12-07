from typing import Literal
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Health check response payload."""

    status: Literal["ok"] = "ok"


class PlantSelection(BaseModel):
    """Selected plant and quantity requested by the user."""

    plant_id: str = Field(..., min_length=1)
    quantity: int = Field(..., ge=1, le=24)


class PlanRequest(BaseModel):
    """Request payload for terrace garden plan calculation."""

    start_mode: Literal["scratch", "existing"] = "scratch"
    budget_tier: Literal["starter", "balanced", "full"] = "starter"
    plants: list[PlantSelection] = Field(default_factory=list)

