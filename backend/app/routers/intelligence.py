from fastapi import APIRouter

from app.services.planner_intelligence import (
    CityClimateProfile,
    ClimateAdviceRequest,
    ClimateAdviceResponse,
    OptimizePlanRequest,
    OptimizePlanResponse,
    get_climate_advice,
    list_cities,
    optimize_garden_plan,
)

router = APIRouter(prefix="/api/intelligence", tags=["intelligence"])


@router.get("/cities", response_model=list[CityClimateProfile])
def get_cities() -> list[CityClimateProfile]:
    """Return Indian city micro-climate profiles."""
    return list_cities()


@router.post("/climate-advice", response_model=ClimateAdviceResponse)
def compute_climate_advice(payload: ClimateAdviceRequest) -> ClimateAdviceResponse:
    """Return city + season specific care mode, soil mix tweaks, and crop suitability alerts."""
    return get_climate_advice(payload)


@router.post("/optimize-plan", response_model=OptimizePlanResponse)
def compute_optimized_plan(payload: OptimizePlanRequest) -> OptimizePlanResponse:
    """Auto-select the highest-value plant + bag mix for a given budget, area, and weekly time."""
    return optimize_garden_plan(payload)
