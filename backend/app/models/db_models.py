from datetime import date, datetime, timezone
from typing import Any, Optional
from uuid import UUID, uuid4

from sqlalchemy import JSON, Column, UniqueConstraint
from sqlmodel import Field, SQLModel


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class UserRecord(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: Optional[str] = None
    city: str = Field(default="bengaluru")
    created_at: Optional[datetime] = Field(default_factory=_utc_now)


class PotRecord(SQLModel, table=True):
    __tablename__ = "pots"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    plan_id: Optional[UUID] = Field(default=None, foreign_key="saved_plans.id", index=True)
    plant_id: str
    container_id: str
    sunlight_band: str = Field(default="full")
    x_pct: Optional[float] = None
    y_pct: Optional[float] = None
    nickname: Optional[str] = None
    planted_at: date = Field(default_factory=date.today)
    stage: str = Field(default="seedling")
    notes: Optional[str] = None
    created_at: Optional[datetime] = Field(default_factory=_utc_now)


class CareLogRecord(SQLModel, table=True):
    __tablename__ = "care_logs"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    pot_id: UUID = Field(foreign_key="pots.id", index=True)
    action: str
    notes: Optional[str] = None
    logged_at: Optional[datetime] = Field(default_factory=_utc_now)


class SavedPlanDB(SQLModel, table=True):
    __tablename__ = "saved_plans"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    status: str = Field(default="draft")
    start_mode: str = Field(default="scratch")
    budget_tier: str = Field(default="starter")
    sunlight_band: str = Field(default="full")
    selected_plants: dict[str, int] = Field(default_factory=dict, sa_column=Column(JSON, nullable=False))
    pot_overrides: dict[str, str] = Field(default_factory=dict, sa_column=Column(JSON, nullable=False))
    layout: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON, nullable=False))
    plan_payload: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON, nullable=False))
    saved_at: Optional[datetime] = Field(default_factory=_utc_now)


class CatalogDatasetRecord(SQLModel, table=True):
    __tablename__ = "catalog_datasets"

    dataset_name: str = Field(primary_key=True)
    items: list[dict[str, Any]] = Field(default_factory=list, sa_column=Column(JSON, nullable=False))
    updated_at: Optional[datetime] = Field(default_factory=_utc_now)


class UserProgressRecord(SQLModel, table=True):
    __tablename__ = "user_progress"
    __table_args__ = (
        UniqueConstraint("user_id", "progress_key", name="uq_user_progress_user_key"),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    progress_key: str = Field(index=True)
    data: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON, nullable=False))
    updated_at: Optional[datetime] = Field(default_factory=_utc_now)


class OtpCodeRecord(SQLModel, table=True):
    __tablename__ = "otp_codes"

    email: str = Field(primary_key=True)
    otp_code: str
    expires_at: float
    failed_attempts: int = Field(default=0)
    updated_at: Optional[datetime] = Field(default_factory=_utc_now)


class AuthRateLimitRecord(SQLModel, table=True):
    __tablename__ = "auth_rate_limits"

    rate_key: str = Field(primary_key=True)
    timestamps: list[float] = Field(default_factory=list, sa_column=Column(JSON, nullable=False))
    updated_at: Optional[datetime] = Field(default_factory=_utc_now)
