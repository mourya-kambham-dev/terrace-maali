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
PlanStatus = Literal["draft", "shopping", "active", "archived"]
SunlightBand = Literal["full", "partial", "shade"]


def _current_india_season(today: Optional[date] = None) -> Literal["summer", "monsoon", "winter"]:
    month = (today or date.today()).month
    if month in (3, 4, 5):
        return "summer"
    if month in (6, 7, 8, 9):
        return "monsoon"
    return "winter"


def _watering_interval_days(
    container_volume_l: float,
    sunlight_band: str,
    season: str,
) -> int:
    """Compute realistic watering interval (days) from pot volume, sun exposure, and season."""
    if container_volume_l <= 8:
        base = 1
    elif container_volume_l <= 18:
        base = 2
    else:
        base = 3

    if season == "summer" and sunlight_band == "full":
        return max(1, base - 1)
    if season == "monsoon":
        return base + 1
    if sunlight_band == "shade":
        return base + 1
    return base


class CreatePotRequest(BaseModel):
    plant_id: str = Field(..., min_length=1, max_length=64)
    container_id: str = Field(..., min_length=1, max_length=32)
    plan_id: Optional[UUID] = None
    sunlight_band: SunlightBand = "full"
    x_pct: Optional[float] = Field(default=None, ge=0, le=100)
    y_pct: Optional[float] = Field(default=None, ge=0, le=100)
    nickname: Optional[str] = Field(default=None, max_length=80)
    planted_at: Optional[date] = None
    stage: PotStage = "seedling"
    notes: Optional[str] = Field(default=None, max_length=500)


class UpdatePotRequest(BaseModel):
    nickname: Optional[str] = Field(default=None, max_length=80)
    stage: Optional[PotStage] = None
    sunlight_band: Optional[SunlightBand] = None
    x_pct: Optional[float] = Field(default=None, ge=0, le=100)
    y_pct: Optional[float] = Field(default=None, ge=0, le=100)
    notes: Optional[str] = Field(default=None, max_length=500)


class CreateCareLogRequest(BaseModel):
    action: CareAction
    notes: Optional[str] = Field(default=None, max_length=300)


class BatchCareRequest(BaseModel):
    pot_ids: list[UUID] = Field(..., min_length=1, max_length=100)
    action: CareAction
    notes: Optional[str] = Field(default=None, max_length=300)


class CareLogItem(BaseModel):
    id: UUID
    action: str
    notes: Optional[str] = None
    logged_at: datetime


class PotItem(BaseModel):
    id: UUID
    plan_id: Optional[UUID] = None
    plant_id: str
    plant_name: str
    container_id: str
    sunlight_band: str = "full"
    x_pct: Optional[float] = None
    y_pct: Optional[float] = None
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
    container_volume_l: float = 15.0,
    sunlight_band: str = "full",
    season: Optional[str] = None,
) -> tuple[str, bool]:
    """Return a context-aware next-step nudge and whether the pot needs attention today."""
    if stage == "harvested":
        return ("Recharge soil with compost before replanting", False)

    if days_since_watered is None:
        return ("Check top 1 inch of soil & water if dry", True)

    active_season = season or _current_india_season()
    water_interval = _watering_interval_days(container_volume_l, sunlight_band, active_season)
    if days_since_watered >= water_interval:
        return (
            f"Last watered {days_since_watered}d ago ({active_season} cadence: {water_interval}d) — check moisture & water",
            True,
        )

    fertilize_logs = [log for log in logs if log.action == "fertilized"]
    if days_since_planted >= 14 and not fertilize_logs:
        return ("2+ weeks old — add a handful of vermicompost", True)

    has_neem = any(log.action == "neem_spray" for log in logs)
    if days_since_planted >= 10 and not has_neem and stage in {"vegetative", "flowering"}:
        return ("Check leaf undersides & do a preventive neem spray", False)

    if stage == "flowering":
        return ("Keep soil evenly moist; avoid wetting open flowers", False)

    if stage == "fruiting":
        return ("Support stems if heavy & check for ripe harvest", False)

    return ("Looking good — check soil moisture tomorrow", False)


def _container_volume_lookup() -> dict[str, float]:
    return {c.id: c.volume_liters for c in get_all_containers()}


def _serialize_pot(
    pot: PotRecord,
    logs: list[CareLogRecord],
    plant_names: dict[str, tuple[str, str]],
    container_volumes: Optional[dict[str, float]] = None,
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

    volumes = container_volumes if container_volumes is not None else _container_volume_lookup()
    container_volume_l = volumes.get(pot.container_id, 15.0)

    next_action, needs_attention = _compute_next_action(
        days_since_planted=days_since_planted,
        days_since_watered=days_since_watered,
        stage=pot.stage,
        logs=sorted_logs,
        container_volume_l=container_volume_l,
        sunlight_band=pot.sunlight_band,
    )

    plant_name, harvest_window = plant_names.get(pot.plant_id, (pot.plant_id.replace("_", " ").title(), "45–60 days"))

    return PotItem(
        id=pot.id,
        plan_id=pot.plan_id,
        plant_id=pot.plant_id,
        plant_name=plant_name,
        container_id=pot.container_id,
        sunlight_band=pot.sunlight_band,
        x_pct=pot.x_pct,
        y_pct=pot.y_pct,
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
    container_volumes = _container_volume_lookup()
    return [_serialize_pot(p, logs_by_pot.get(p.id, []), plant_names, container_volumes) for p in pots]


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

    if payload.plan_id is not None:
        plan = session.exec(
            select(SavedPlanDB).where(SavedPlanDB.id == payload.plan_id, SavedPlanDB.user_id == user.id)
        ).first()
        if plan is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved plan not found.")

    pot = PotRecord(
        user_id=user.id,
        plan_id=payload.plan_id,
        plant_id=payload.plant_id,
        container_id=payload.container_id,
        sunlight_band=payload.sunlight_band,
        x_pct=payload.x_pct,
        y_pct=payload.y_pct,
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
    """Update a pot's growth stage, position, sunlight zone, nickname, or notes."""
    pot = session.exec(
        select(PotRecord).where(PotRecord.id == pot_id, PotRecord.user_id == user.id)
    ).first()
    if pot is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pot not found.")

    if payload.nickname is not None:
        pot.nickname = payload.nickname.strip() or None
    if payload.stage is not None:
        pot.stage = payload.stage
    if payload.sunlight_band is not None:
        pot.sunlight_band = payload.sunlight_band
    if payload.x_pct is not None:
        pot.x_pct = payload.x_pct
    if payload.y_pct is not None:
        pot.y_pct = payload.y_pct
    if payload.notes is not None:
        pot.notes = payload.notes.strip() or None

    session.add(pot)
    session.commit()
    session.refresh(pot)

    logs = session.exec(select(CareLogRecord).where(CareLogRecord.pot_id == pot.id)).all()
    return _serialize_pot(pot, list(logs), _plant_lookup())


@router.post("/care/batch", response_model=list[PotItem], status_code=status.HTTP_201_CREATED)
def log_batch_care(
    payload: BatchCareRequest,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[PotItem]:
    """Log one care action across multiple pots owned by the signed-in user."""
    unique_ids = list(dict.fromkeys(payload.pot_ids))
    pots = session.exec(
        select(PotRecord).where(PotRecord.id.in_(unique_ids), PotRecord.user_id == user.id)
    ).all()
    if len(pots) != len(unique_ids):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="One or more pots not found.")

    cleaned_notes = payload.notes.strip() if payload.notes else None
    for pot in pots:
        session.add(
            CareLogRecord(
                pot_id=pot.id,
                action=payload.action,
                notes=cleaned_notes,
            )
        )
        if payload.action == "harvested" and pot.stage != "harvested":
            pot.stage = "harvested"
            session.add(pot)

    session.commit()

    all_logs = session.exec(
        select(CareLogRecord).where(CareLogRecord.pot_id.in_(unique_ids))
    ).all()
    logs_by_pot: dict[UUID, list[CareLogRecord]] = {}
    for log in all_logs:
        logs_by_pot.setdefault(log.pot_id, []).append(log)

    pots_by_id = {p.id: p for p in pots}
    plant_names = _plant_lookup()
    container_volumes = _container_volume_lookup()
    return [
        _serialize_pot(pots_by_id[pid], logs_by_pot.get(pid, []), plant_names, container_volumes)
        for pid in unique_ids
    ]


class CreateSavedPlanRequest(BaseModel):
    status: PlanStatus = "draft"
    start_mode: str = "scratch"
    budget_tier: str = "starter"
    sunlight_band: str = "full"
    selected_plants: dict[str, int] = Field(default_factory=dict)
    pot_overrides: dict[str, str] = Field(default_factory=dict)
    layout: dict[str, Any] = Field(default_factory=dict)
    plan_payload: dict[str, Any] = Field(default_factory=dict)


class UpdateSavedPlanRequest(BaseModel):
    status: Optional[PlanStatus] = None
    start_mode: Optional[str] = None
    budget_tier: Optional[str] = None
    sunlight_band: Optional[str] = None
    selected_plants: Optional[dict[str, int]] = None
    pot_overrides: Optional[dict[str, str]] = None
    layout: Optional[dict[str, Any]] = None
    plan_payload: Optional[dict[str, Any]] = None


class SavedPlanItem(BaseModel):
    id: UUID
    saved_at: datetime
    user_email: str
    status: str
    start_mode: str
    budget_tier: str
    sunlight_band: str
    selected_plants: dict[str, int]
    pot_overrides: dict[str, str]
    layout: dict[str, Any]
    plan_payload: dict[str, Any]


class ActivatePlanResponse(BaseModel):
    plan: SavedPlanItem
    pots: list[PotItem]
    created_count: int


def _serialize_saved_plan(row: SavedPlanDB, user_email: str) -> SavedPlanItem:
    return SavedPlanItem(
        id=row.id,
        saved_at=row.saved_at or datetime.now(timezone.utc),
        user_email=user_email,
        status=row.status or "draft",
        start_mode=row.start_mode,
        budget_tier=row.budget_tier,
        sunlight_band=row.sunlight_band,
        selected_plants=row.selected_plants or {},
        pot_overrides=row.pot_overrides or {},
        layout=row.layout or {},
        plan_payload=row.plan_payload or {},
    )


@router.get("/plans", response_model=list[SavedPlanItem])
def list_saved_plans(
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[SavedPlanItem]:
    """Return all saved plans for the signed-in user."""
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
    """Save a calculated garden plan for the signed-in user."""
    row = SavedPlanDB(
        user_id=user.id,
        status=payload.status,
        start_mode=payload.start_mode,
        budget_tier=payload.budget_tier,
        sunlight_band=payload.sunlight_band,
        selected_plants=payload.selected_plants,
        pot_overrides=payload.pot_overrides,
        layout=payload.layout,
        plan_payload=payload.plan_payload,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return _serialize_saved_plan(row, user.email)


@router.patch("/plans/{plan_id}", response_model=SavedPlanItem)
def update_saved_plan(
    plan_id: UUID,
    payload: UpdateSavedPlanRequest,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> SavedPlanItem:
    """Update a saved plan's status, spatial layout, or selections."""
    row = session.exec(
        select(SavedPlanDB).where(SavedPlanDB.id == plan_id, SavedPlanDB.user_id == user.id)
    ).first()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved plan not found.")

    if payload.status is not None:
        row.status = payload.status
    if payload.start_mode is not None:
        row.start_mode = payload.start_mode
    if payload.budget_tier is not None:
        row.budget_tier = payload.budget_tier
    if payload.sunlight_band is not None:
        row.sunlight_band = payload.sunlight_band
    if payload.selected_plants is not None:
        row.selected_plants = payload.selected_plants
    if payload.pot_overrides is not None:
        row.pot_overrides = payload.pot_overrides
    if payload.layout is not None:
        row.layout = payload.layout
    if payload.plan_payload is not None:
        row.plan_payload = payload.plan_payload

    session.add(row)
    session.commit()
    session.refresh(row)
    return _serialize_saved_plan(row, user.email)


@router.post("/plans/{plan_id}/activate", response_model=ActivatePlanResponse)
def activate_saved_plan(
    plan_id: UUID,
    user: UserRecord = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> ActivatePlanResponse:
    """Convert a saved plan into live tracked pots and initialize its setup queue."""
    plan = session.exec(
        select(SavedPlanDB).where(SavedPlanDB.id == plan_id, SavedPlanDB.user_id == user.id)
    ).first()
    if plan is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved plan not found.")

    existing_pots = session.exec(
        select(PotRecord).where(PotRecord.plan_id == plan.id, PotRecord.user_id == user.id)
    ).all()

    plant_names = _plant_lookup()
    container_volumes = _container_volume_lookup()

    if existing_pots:
        if plan.status != "active":
            plan.status = "active"
            session.add(plan)
            session.commit()
            session.refresh(plan)

        pot_ids = [p.id for p in existing_pots]
        all_logs = session.exec(select(CareLogRecord).where(CareLogRecord.pot_id.in_(pot_ids))).all()
        logs_by_pot: dict[UUID, list[CareLogRecord]] = {}
        for log in all_logs:
            logs_by_pot.setdefault(log.pot_id, []).append(log)

        return ActivatePlanResponse(
            plan=_serialize_saved_plan(plan, user.email),
            pots=[
                _serialize_pot(p, logs_by_pot.get(p.id, []), plant_names, container_volumes)
                for p in existing_pots
            ],
            created_count=0,
        )

    plants_by_id = {p.id: p for p in get_all_plants()}
    valid_containers = {c.id for c in get_all_containers()}
    placements = (plan.layout or {}).get("placements")
    created_pots: list[PotRecord] = []

    if isinstance(placements, list) and placements:
        for item in placements:
            if not isinstance(item, dict):
                continue
            pid = str(item.get("plant_id") or "")
            plant = plants_by_id.get(pid)
            if plant is None:
                continue
            cid = str(item.get("container_id") or (plan.pot_overrides or {}).get(pid) or plant.recommended_container_id)
            if cid not in valid_containers:
                cid = plant.recommended_container_id
            sun = str(item.get("sunlight_band") or plan.sunlight_band or "full")
            if sun not in ("full", "partial", "shade"):
                sun = "full"
            x_val = item.get("x_pct")
            y_val = item.get("y_pct")
            pot = PotRecord(
                user_id=user.id,
                plan_id=plan.id,
                plant_id=pid,
                container_id=cid,
                sunlight_band=sun,
                x_pct=float(x_val) if isinstance(x_val, (int, float)) else None,
                y_pct=float(y_val) if isinstance(y_val, (int, float)) else None,
                stage="seedling",
            )
            session.add(pot)
            created_pots.append(pot)
    else:
        for pid, raw_count in (plan.selected_plants or {}).items():
            plant = plants_by_id.get(pid)
            if plant is None:
                continue
            count = max(0, int(raw_count))
            cid = (plan.pot_overrides or {}).get(pid) or plant.recommended_container_id
            if cid not in valid_containers:
                cid = plant.recommended_container_id
            sun = plan.sunlight_band if plan.sunlight_band in ("full", "partial", "shade") else "full"
            for _ in range(count):
                pot = PotRecord(
                    user_id=user.id,
                    plan_id=plan.id,
                    plant_id=pid,
                    container_id=cid,
                    sunlight_band=sun,
                    stage="seedling",
                )
                session.add(pot)
                created_pots.append(pot)

    if not created_pots:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Plan has no valid plants to activate.",
        )

    plan.status = "active"
    session.add(plan)

    setup_key = f"setup:{plan.id}"
    existing_progress = session.exec(
        select(UserProgressRecord).where(
            UserProgressRecord.user_id == user.id,
            UserProgressRecord.progress_key == setup_key,
        )
    ).first()
    if existing_progress is None:
        session.add(
            UserProgressRecord(
                user_id=user.id,
                progress_key=setup_key,
                data={"completed_steps": [], "activated_at": datetime.now(timezone.utc).isoformat()},
            )
        )

    session.commit()
    for pot in created_pots:
        session.refresh(pot)
    session.refresh(plan)

    return ActivatePlanResponse(
        plan=_serialize_saved_plan(plan, user.email),
        pots=[_serialize_pot(p, [], plant_names, container_volumes) for p in created_pots],
        created_count=len(created_pots),
    )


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
