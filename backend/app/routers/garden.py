from datetime import date, datetime, timezone
from typing import Any, Literal, Optional
from uuid import UUID

import jwt
from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from app.config import settings
from app.db import get_session
from app.models.db_models import (
    CareLogRecord,
    PotRecord,
    SavedPlanDB,
    UserProgressRecord,
    UserRecord,
)
from app.services.soil_engine import get_all_containers, get_all_plants

router = APIRouter(prefix="/api/garden", tags=["garden"])

PotStage = Literal["seedling", "vegetative", "flowering", "fruiting", "harvested"]
CareAction = Literal["watered", "fertilized", "neem_spray", "pruned", "harvested"]


class CreatePotRequest(BaseModel):
    plant_id: str = Field(..., min_length=1, max_length=64)
    container_id: str = Field(..., min_length=1, max_length=32)
    nickname: Optional[str] = Field(default=None, max_length=80)
    planted_at: Optional[date] = None
    stage: PotStage = "seedling"
    notes: Optional[str] = Field(default=None, max_length=500)


class UpdatePotRequest(BaseModel):
    nickname: Optional[str] = Field(default=None, max_length=80)
    stage: Optional[PotStage] = None
    notes: Optional[str] = Field(default=None, max_length=500)


class CreateCareLogRequest(BaseModel):
    action: CareAction
    notes: Optional[str] = Field(default=None, max_length=300)


class CareLogItem(BaseModel):
    id: UUID
    action: str
    notes: Optional[str] = None
    logged_at: datetime


class PotItem(BaseModel):
    id: UUID
    plant_id: str
    plant_name: str
    container_id: str
    nickname: Optional[str] = None
    planted_at: date
    days_since_planted: int
    stage: str
    notes: Optional[str] = None
    harvest_window: str
    last_watered_at: Optional[datetime] = None
    days_since_watered: Optional[int] = None
    next_action: str
    needs_attention: bool
    recent_logs: list[CareLogItem] = Field(default_factory=list)


def get_current_user(
    authorization: Optional[str] = Header(default=None),
    session: Session = Depends(get_session),
) -> UserRecord:
    """Decode Bearer JWT and return or create the corresponding UserRecord."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please sign in to access your garden.",
        )

    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or invalid. Please sign in again.",
        ) from exc

    email = str(payload.get("email") or payload.get("sub") or "").strip().lower()
    if not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid session token.",
        )

    user = session.exec(select(UserRecord).where(UserRecord.email == email)).first()
    if user is None:
        user = UserRecord(
            email=email,
            name=str(payload.get("name") or email.split("@", 1)[0]),
        )
        session.add(user)
        session.commit()
        session.refresh(user)
    return user


def _compute_next_action(
    days_since_planted: int,
    days_since_watered: Optional[int],
    stage: str,
    logs: list[CareLogRecord],
) -> tuple[str, bool]:
    """Return a practical next-step nudge and whether the pot needs attention today."""
    if stage == "harvested":
        return ("Recharge soil with compost before replanting", False)

    if days_since_watered is None:
        return ("Check top 1 inch of soil & water if dry", True)

    if days_since_watered >= 2:
        return (f"Last watered {days_since_watered}d ago — check moisture & water", True)

    has_fertilized = any(log.action == "fertilized" for log in logs)
    if days_since_planted >= 14 and not has_fertilized:
        return ("2+ weeks old — add a handful of vermicompost", True)

    has_neem = any(log.action == "neem_spray" for log in logs)
    if days_since_planted >= 10 and not has_neem and stage in {"vegetative", "flowering"}:
        return ("Check leaf undersides & do a preventive neem spray", False)

    if stage == "flowering":
        return ("Keep soil evenly moist; avoid wetting open flowers", False)

    if stage == "fruiting":
        return ("Support stems if heavy & check for ripe harvest", False)

    return ("Looking good — check soil moisture tomorrow", False)


def _serialize_pot(
    pot: PotRecord,
    logs: list[CareLogRecord],
    plant_names: dict[str, tuple[str, str]],
) -> PotItem:
    today = date.today()
    now = datetime.now(timezone.utc)
    days_since_planted = max(0, (today - pot.planted_at).days)

    sorted_logs = sorted(
        logs,
        key=lambda l: l.logged_at or datetime.min.replace(tzinfo=timezone.utc),
        reverse=True,
    )

    water_logs = [l for l in sorted_logs if l.action == "watered" and l.logged_at is not None]
    last_watered_at = water_logs[0].logged_at if water_logs else None
    days_since_watered: Optional[int] = None
    if last_watered_at is not None:
        lw = last_watered_at if last_watered_at.tzinfo else last_watered_at.replace(tzinfo=timezone.utc)
        days_since_watered = max(0, (now.date() - lw.date()).days)

    next_action, needs_attention = _compute_next_action(
        days_since_planted=days_since_planted,
        days_since_watered=days_since_watered,
        stage=pot.stage,
        logs=sorted_logs,
    )

    plant_name, harvest_window = plant_names.get(pot.plant_id, (pot.plant_id.replace("_", " ").title(), "45–60 days"))

    return PotItem(
        id=pot.id,
        plant_id=pot.plant_id,
        plant_name=plant_name,
        container_id=pot.container_id,
        nickname=pot.nickname,
        planted_at=pot.planted_at,
        days_since_planted=days_since_planted,
        stage=pot.stage,
        notes=pot.notes,
        harvest_window=harvest_window,
        last_watered_at=last_watered_at,
        days_since_watered=days_since_watered,
        next_action=next_action,
        needs_attention=needs_attention,
        recent_logs=[
            CareLogItem(
                id=log.id,
                action=log.action,
                notes=log.notes,
                logged_at=log.logged_at or now,
            )
            for log in sorted_logs[:5]
        ],
    )


def _plant_lookup() -> dict[str, tuple[str, str]]:
    return {
        p.id: (p.name.en, p.days_to_harvest or "45–60 days")
        for p in get_all_plants()
    }


@router.get("/pots", response_model=list[PotItem])
def list_pots(
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[PotItem]:
    """Return all pots owned by the signed-in user with care nudges and recent logs."""
    pots = session.exec(
        select(PotRecord)
        .where(PotRecord.user_id == user.id)
        .order_by(PotRecord.planted_at.desc(), PotRecord.created_at.desc())
    ).all()

    if not pots:
        return []

    pot_ids = [p.id for p in pots]
    all_logs = session.exec(
        select(CareLogRecord).where(CareLogRecord.pot_id.in_(pot_ids))
    ).all()

    logs_by_pot: dict[UUID, list[CareLogRecord]] = {}
    for log in all_logs:
        logs_by_pot.setdefault(log.pot_id, []).append(log)

    plant_names = _plant_lookup()
    return [_serialize_pot(p, logs_by_pot.get(p.id, []), plant_names) for p in pots]


@router.post("/pots", response_model=PotItem, status_code=status.HTTP_201_CREATED)
def create_pot(
    payload: CreatePotRequest,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> PotItem:
    """Add a new pot to the signed-in user's garden."""
    valid_plants = {p.id for p in get_all_plants()}
    if payload.plant_id not in valid_plants:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unknown plant_id.")

    valid_containers = {c.id for c in get_all_containers()}
    if payload.container_id not in valid_containers:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unknown container_id.")

    pot = PotRecord(
        user_id=user.id,
        plant_id=payload.plant_id,
        container_id=payload.container_id,
        nickname=payload.nickname.strip() if payload.nickname else None,
        planted_at=payload.planted_at or date.today(),
        stage=payload.stage,
        notes=payload.notes.strip() if payload.notes else None,
    )
    session.add(pot)
    session.commit()
    session.refresh(pot)
    return _serialize_pot(pot, [], _plant_lookup())


@router.patch("/pots/{pot_id}", response_model=PotItem)
def update_pot(
    pot_id: UUID,
    payload: UpdatePotRequest,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> PotItem:
    """Update a pot's growth stage, nickname, or notes."""
    pot = session.exec(
        select(PotRecord).where(PotRecord.id == pot_id, PotRecord.user_id == user.id)
    ).first()
    if pot is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pot not found.")

    if payload.nickname is not None:
        pot.nickname = payload.nickname.strip() or None
    if payload.stage is not None:
        pot.stage = payload.stage
    if payload.notes is not None:
        pot.notes = payload.notes.strip() or None

    session.add(pot)
    session.commit()
    session.refresh(pot)

    logs = session.exec(select(CareLogRecord).where(CareLogRecord.pot_id == pot.id)).all()
    return _serialize_pot(pot, list(logs), _plant_lookup())


class CreateSavedPlanRequest(BaseModel):
    start_mode: str = "scratch"
    budget_tier: str = "starter"
    sunlight_band: str = "full"
    selected_plants: dict[str, int] = Field(default_factory=dict)
    pot_overrides: dict[str, str] = Field(default_factory=dict)
    plan_payload: dict[str, Any] = Field(default_factory=dict)


class SavedPlanItem(BaseModel):
    id: UUID
    saved_at: datetime
    user_email: str
    start_mode: str
    budget_tier: str
    sunlight_band: str
    selected_plants: dict[str, int]
    pot_overrides: dict[str, str]
    plan_payload: dict[str, Any]


def _serialize_saved_plan(row: SavedPlanDB, user_email: str) -> SavedPlanItem:
    return SavedPlanItem(
        id=row.id,
        saved_at=row.saved_at or datetime.now(timezone.utc),
        user_email=user_email,
        start_mode=row.start_mode,
        budget_tier=row.budget_tier,
        sunlight_band=row.sunlight_band,
        selected_plants=row.selected_plants or {},
        pot_overrides=row.pot_overrides or {},
        plan_payload=row.plan_payload or {},
    )


@router.get("/plans", response_model=list[SavedPlanItem])
def list_saved_plans(
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[SavedPlanItem]:
    """Return all saved plans for the signed-in user from Supabase."""
    rows = session.exec(
        select(SavedPlanDB)
        .where(SavedPlanDB.user_id == user.id)
        .order_by(SavedPlanDB.saved_at.desc())
    ).all()
    return [_serialize_saved_plan(r, user.email) for r in rows]


@router.post("/plans", response_model=SavedPlanItem, status_code=status.HTTP_201_CREATED)
def create_saved_plan(
    payload: CreateSavedPlanRequest,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> SavedPlanItem:
    """Save a calculated garden plan to Supabase for the signed-in user."""
    row = SavedPlanDB(
        user_id=user.id,
        start_mode=payload.start_mode,
        budget_tier=payload.budget_tier,
        sunlight_band=payload.sunlight_band,
        selected_plants=payload.selected_plants,
        pot_overrides=payload.pot_overrides,
        plan_payload=payload.plan_payload,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return _serialize_saved_plan(row, user.email)


@router.delete("/plans/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_saved_plan(
    plan_id: UUID,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> None:
    """Delete a saved plan owned by the signed-in user."""
    row = session.exec(
        select(SavedPlanDB).where(SavedPlanDB.id == plan_id, SavedPlanDB.user_id == user.id)
    ).first()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved plan not found.")
    session.delete(row)
    session.commit()


class UserProgressPayload(BaseModel):
    data: dict[str, Any] = Field(default_factory=dict)


@router.get("/progress/{progress_key}", response_model=UserProgressPayload)
def get_user_progress(
    progress_key: str,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> UserProgressPayload:
    """Fetch persisted checklist/timeline/basics progress for the signed-in user."""
    row = session.exec(
        select(UserProgressRecord).where(
            UserProgressRecord.user_id == user.id,
            UserProgressRecord.progress_key == progress_key,
        )
    ).first()
    return UserProgressPayload(data=row.data if row else {})


@router.put("/progress/{progress_key}", response_model=UserProgressPayload)
def save_user_progress(
    progress_key: str,
    payload: UserProgressPayload,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> UserProgressPayload:
    """Upsert checklist/timeline/basics progress in Supabase for the signed-in user."""
    row = session.exec(
        select(UserProgressRecord).where(
            UserProgressRecord.user_id == user.id,
            UserProgressRecord.progress_key == progress_key,
        )
    ).first()
    if row is None:
        row = UserProgressRecord(
            user_id=user.id,
            progress_key=progress_key,
            data=payload.data,
        )
    else:
        row.data = payload.data
        row.updated_at = datetime.now(timezone.utc)
    session.add(row)
    session.commit()
    session.refresh(row)
    return UserProgressPayload(data=row.data)


@router.delete("/pots/{pot_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_pot(
    pot_id: UUID,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> None:
    """Remove a pot and its care logs."""
    pot = session.exec(
        select(PotRecord).where(PotRecord.id == pot_id, PotRecord.user_id == user.id)
    ).first()
    if pot is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pot not found.")

    logs = session.exec(select(CareLogRecord).where(CareLogRecord.pot_id == pot.id)).all()
    for log in logs:
        session.delete(log)
    session.delete(pot)
    session.commit()


@router.post("/pots/{pot_id}/logs", response_model=PotItem, status_code=status.HTTP_201_CREATED)
def log_pot_care(
    pot_id: UUID,
    payload: CreateCareLogRequest,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> PotItem:
    """Log a care action (watered, fertilized, neem_spray, pruned, harvested) for a pot."""
    pot = session.exec(
        select(PotRecord).where(PotRecord.id == pot_id, PotRecord.user_id == user.id)
    ).first()
    if pot is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pot not found.")

    log = CareLogRecord(
        pot_id=pot.id,
        action=payload.action,
        notes=payload.notes.strip() if payload.notes else None,
    )
    session.add(log)
    if payload.action == "harvested" and pot.stage != "harvested":
        pot.stage = "harvested"
        session.add(pot)
    session.commit()
    session.refresh(pot)

    logs = session.exec(select(CareLogRecord).where(CareLogRecord.pot_id == pot.id)).all()
    return _serialize_pot(pot, list(logs), _plant_lookup())


class CreateSavedPlanRequest(BaseModel):
    start_mode: str = "scratch"
    budget_tier: str = "starter"
    sunlight_band: str = "full"
    selected_plants: dict[str, int] = Field(default_factory=dict)
    pot_overrides: dict[str, str] = Field(default_factory=dict)
    plan_payload: dict[str, Any] = Field(default_factory=dict)


class SavedPlanItem(BaseModel):
    id: UUID
    saved_at: datetime
    user_email: str
    start_mode: str
    budget_tier: str
    sunlight_band: str
    selected_plants: dict[str, int]
    pot_overrides: dict[str, str]
    plan_payload: dict[str, Any]


def _serialize_saved_plan(row: SavedPlanDB, user_email: str) -> SavedPlanItem:
    return SavedPlanItem(
        id=row.id,
        saved_at=row.saved_at or datetime.now(timezone.utc),
        user_email=user_email,
        start_mode=row.start_mode,
        budget_tier=row.budget_tier,
        sunlight_band=row.sunlight_band,
        selected_plants=row.selected_plants or {},
        pot_overrides=row.pot_overrides or {},
        plan_payload=row.plan_payload or {},
    )


@router.get("/plans", response_model=list[SavedPlanItem])
def list_saved_plans(
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[SavedPlanItem]:
    """Return all saved plans for the signed-in user from Supabase."""
    rows = session.exec(
        select(SavedPlanDB)
        .where(SavedPlanDB.user_id == user.id)
        .order_by(SavedPlanDB.saved_at.desc())
    ).all()
    return [_serialize_saved_plan(r, user.email) for r in rows]


@router.post("/plans", response_model=SavedPlanItem, status_code=status.HTTP_201_CREATED)
def create_saved_plan(
    payload: CreateSavedPlanRequest,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> SavedPlanItem:
    """Save a calculated garden plan to Supabase for the signed-in user."""
    row = SavedPlanDB(
        user_id=user.id,
        start_mode=payload.start_mode,
        budget_tier=payload.budget_tier,
        sunlight_band=payload.sunlight_band,
        selected_plants=payload.selected_plants,
        pot_overrides=payload.pot_overrides,
        plan_payload=payload.plan_payload,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return _serialize_saved_plan(row, user.email)


@router.delete("/plans/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_saved_plan(
    plan_id: UUID,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> None:
    """Delete a saved plan owned by the signed-in user."""
    row = session.exec(
        select(SavedPlanDB).where(SavedPlanDB.id == plan_id, SavedPlanDB.user_id == user.id)
    ).first()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved plan not found.")
    session.delete(row)
    session.commit()


class UserProgressPayload(BaseModel):
    data: dict[str, Any] = Field(default_factory=dict)


@router.get("/progress/{progress_key}", response_model=UserProgressPayload)
def get_user_progress(
    progress_key: str,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> UserProgressPayload:
    """Fetch persisted checklist/timeline/basics progress for the signed-in user."""
    row = session.exec(
        select(UserProgressRecord).where(
            UserProgressRecord.user_id == user.id,
            UserProgressRecord.progress_key == progress_key,
        )
    ).first()
    return UserProgressPayload(data=row.data if row else {})


@router.put("/progress/{progress_key}", response_model=UserProgressPayload)
def save_user_progress(
    progress_key: str,
    payload: UserProgressPayload,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> UserProgressPayload:
    """Upsert checklist/timeline/basics progress in Supabase for the signed-in user."""
    row = session.exec(
        select(UserProgressRecord).where(
            UserProgressRecord.user_id == user.id,
            UserProgressRecord.progress_key == progress_key,
        )
    ).first()
    if row is None:
        row = UserProgressRecord(
            user_id=user.id,
            progress_key=progress_key,
            data=payload.data,
        )
    else:
        row.data = payload.data
        row.updated_at = datetime.now(timezone.utc)
    session.add(row)
    session.commit()
    session.refresh(row)
    return UserProgressPayload(data=row.data)
