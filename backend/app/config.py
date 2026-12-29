import os
from pathlib import Path
from dotenv import load_dotenv

_BACKEND_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(_BACKEND_ROOT / ".env")


def _parse_origins(raw: str) -> list[str]:
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or ["http://localhost:5173"]


_DEV_JWT_DEFAULT = "terracemaali-local-dev-jwt-secret"


class Settings:
    """Application settings loaded from environment variables."""

    app_name: str = os.getenv("APP_NAME", "teraMaali")
    app_env: str = os.getenv("APP_ENV", "development")
    allowed_origins: list[str] = _parse_origins(
        os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
    )
    jwt_secret: str = os.getenv("JWT_SECRET", _DEV_JWT_DEFAULT)
    jwt_algorithm: str = "HS256"
    jwt_expiry_hours: int = int(os.getenv("JWT_EXPIRY_HOURS", "168"))
    google_client_id: str = os.getenv("GOOGLE_CLIENT_ID", "")
    otp_expiry_minutes: int = int(os.getenv("OTP_EXPIRY_MINUTES", "5"))
    resend_api_key: str = os.getenv("RESEND_API_KEY", "")
    email_from: str = os.getenv("EMAIL_FROM", "teraMaali <onboarding@resend.dev>")
    smtp_host: str = os.getenv("SMTP_HOST", "")
    smtp_port: int = int(os.getenv("SMTP_PORT", "587"))
    smtp_username: str = os.getenv("SMTP_USERNAME", "")
    smtp_password: str = os.getenv("SMTP_PASSWORD", "")
    smtp_use_tls: bool = os.getenv("SMTP_USE_TLS", "true").lower() in {"1", "true", "yes"}
    database_url: str = os.getenv("DATABASE_URL", "")
    admin_secret: str = os.getenv("ADMIN_SECRET", "")

    def validate_production_secrets(self) -> None:
        """Fail fast in production if JWT_SECRET is missing or uses a dev placeholder."""
        if self.app_env.lower() == "production" and (
            not self.jwt_secret
            or self.jwt_secret == _DEV_JWT_DEFAULT
            or self.jwt_secret.startswith("dev-")
            or "change-in-prod" in self.jwt_secret
        ):
            raise RuntimeError(
                "JWT_SECRET must be set to a strong secret when APP_ENV=production."
            )


settings = Settings()
settings.validate_production_secrets()
