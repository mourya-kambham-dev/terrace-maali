from typing import Optional
from fastapi import APIRouter, Query

from app.services.planner_intelligence import (
    CityClimateProfile,
    CityId,
    ClimateAdviceRequest,
    ClimateAdviceResponse,
    LocationContextResponse,
    OptimizePlanRequest,
    OptimizePlanResponse,
    get_climate_advice,
    get_location_context,
    list_cities,
    optimize_garden_plan,
)

router = APIRouter(prefix="/api/intelligence", tags=["intelligence"])


@router.get("/cities", response_model=list[CityClimateProfile])
def get_cities() -> list[CityClimateProfile]:
    """Return Indian city micro-climate profiles."""
    return list_cities()


@router.get("/location-context", response_model=LocationContextResponse)
def read_location_context(
    city: Optional[CityId] = Query(default=None),
    lat: Optional[float] = Query(default=None),
    lon: Optional[float] = Query(default=None),
    month: Optional[int] = Query(default=None, ge=1, le=12),
) -> LocationContextResponse:
    """Resolve city (from city ID or coordinates) and return regional current season + climate context."""
    return get_location_context(city=city, lat=lat, lon=lon, month=month)


@router.post("/climate-advice", response_model=ClimateAdviceResponse)
def compute_climate_advice(payload: ClimateAdviceRequest) -> ClimateAdviceResponse:
    """Return city + season specific care mode, soil mix tweaks, and crop suitability alerts."""
    return get_climate_advice(payload)


@router.post("/optimize-plan", response_model=OptimizePlanResponse)
def compute_optimized_plan(payload: OptimizePlanRequest) -> OptimizePlanResponse:
    """Auto-select the highest-value plant + bag mix for a given budget, area, and weekly time."""
    return optimize_garden_plan(payload)
