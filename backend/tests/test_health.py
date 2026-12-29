from fastapi.middleware.cors import CORSMiddleware
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app, health_check


def test_health_returns_ok() -> None:
    result = health_check()
    assert result.model_dump() == {"status": "ok"}


def test_cors_allows_localhost_5173() -> None:
    cors_middlewares = [m for m in app.user_middleware if m.cls is CORSMiddleware]
    assert len(cors_middlewares) == 1
    assert "http://localhost:5173" in cors_middlewares[0].kwargs["allow_origins"]


def test_refresh_catalogs_requires_admin_secret(monkeypatch) -> None:
    client = TestClient(app)
    monkeypatch.setattr(settings, "admin_secret", "test-secret-123")

    unauth = client.post("/api/health/refresh-catalogs")
    assert unauth.status_code == 403

    wrong = client.post("/api/health/refresh-catalogs", headers={"X-Admin-Secret": "wrong"})
    assert wrong.status_code == 403

    ok = client.post("/api/health/refresh-catalogs", headers={"X-Admin-Secret": "test-secret-123"})
    assert ok.status_code == 200
    assert ok.json() == {"status": "ok"}
