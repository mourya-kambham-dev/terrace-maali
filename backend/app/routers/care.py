from fastapi import APIRouter, HTTPException, status

from app.models.schemas import CareDiagnoseRequest, CareDiagnoseResponse, CareSymptom
from app.services.soil_engine import diagnose_plant_care, get_all_care_symptoms

router = APIRouter(prefix="/api/care", tags=["care"])


@router.get("/symptoms", response_model=list[CareSymptom])
def list_care_symptoms() -> list[CareSymptom]:
    """Return verifiable mid-garden symptom guides."""
    return get_all_care_symptoms()


@router.post("/diagnose", response_model=CareDiagnoseResponse)
def diagnose_garden_care(payload: CareDiagnoseRequest) -> CareDiagnoseResponse:
    """Return stage-based care, pot/sun mismatch checks, and optional symptom diagnosis."""
    try:
        return diagnose_plant_care(payload)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
