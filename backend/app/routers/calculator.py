from fastapi import APIRouter, HTTPException, status

from app.models.schemas import PlanRequest, PlanResponse
from app.services.soil_engine import calculate_plan

router = APIRouter(prefix="/api", tags=["calculator"])


@router.post("/calculate-plan", response_model=PlanResponse)
def compute_garden_plan(payload: PlanRequest) -> PlanResponse:
    """Calculate 40-30-30 soil mix, grow-bag counts, INR budget, and contextual tips."""
    try:
        return calculate_plan(payload)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

