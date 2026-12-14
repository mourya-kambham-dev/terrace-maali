import pytest

from app.config import settings


@pytest.fixture(autouse=True)
def _isolate_email_settings(monkeypatch: pytest.MonkeyPatch) -> None:
    """Keep tests offline and deterministic even when backend/.env defines SMTP/Resend."""
    monkeypatch.setattr(settings, "app_env", "development")
    monkeypatch.setattr(settings, "resend_api_key", "")
    monkeypatch.setattr(settings, "smtp_host", "")
