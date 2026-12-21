from collections.abc import Generator
from functools import lru_cache

from fastapi import HTTPException, status
from sqlalchemy.engine import Engine
from sqlmodel import Session, create_engine, text

from app.config import settings


def _normalize_database_url(raw_url: str) -> str:
    """Ensure Postgres URLs use the psycopg v3 dialect."""
    url = raw_url.strip()
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg://", 1)
    return url


@lru_cache(maxsize=1)
def get_engine() -> Engine:
    """Create and cache the SQLModel/SQLAlchemy engine from DATABASE_URL."""
    if not settings.database_url.strip():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="DATABASE_URL is not configured.",
        )

    url = _normalize_database_url(settings.database_url)
    connect_args = {}
    if url.startswith("postgresql+psycopg://"):
        # Required for Supabase Transaction Pooler (PgBouncer on port 6543).
        connect_args["prepare_threshold"] = None

    return create_engine(
        url,
        pool_pre_ping=True,
        connect_args=connect_args,
    )


def get_session() -> Generator[Session, None, None]:
    """Yield a request-scoped database session."""
    engine = get_engine()
    with Session(engine) as session:
        yield session


def check_db_connection() -> bool:
    """Run a lightweight SELECT 1 to verify database connectivity."""
    engine = get_engine()
    with Session(engine) as session:
        session.exec(text("SELECT 1"))
    return True
