import os
from pathlib import Path
from dotenv import load_dotenv

_BACKEND_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(_BACKEND_ROOT / ".env")


def _parse_origins(raw: str) -> list[str]:
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or ["http://localhost:5173"]


class Settings:
    """Application settings loaded from environment variables."""

    app_name: str = os.getenv("APP_NAME", "terraceMaali")
    app_env: str = os.getenv("APP_ENV", "development")
    allowed_origins: list[str] = _parse_origins(
        os.getenv("ALLOWED_ORIGINS", os.getenv("FRONTEND_ORIGIN", "http://localhost:5173"))
    )
    jwt_secret: str = os.getenv("JWT_SECRET", "terracemaali-local-dev-jwt-secret")
    jwt_algorithm: str = "HS256"
    jwt_expiry_hours: int = int(os.getenv("JWT_EXPIRY_HOURS", "168"))
    google_client_id: str = os.getenv("GOOGLE_CLIENT_ID", "")
    otp_expiry_minutes: int = int(os.getenv("OTP_EXPIRY_MINUTES", "5"))


settings = Settings()
