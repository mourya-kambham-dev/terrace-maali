from fastapi.middleware.cors import CORSMiddleware

from app.main import app, health_check


def test_health_returns_ok() -> None:
    result = health_check()
    assert result.model_dump() == {"status": "ok"}


def test_cors_allows_localhost_5173() -> None:
    cors_middlewares = [m for m in app.user_middleware if m.cls is CORSMiddleware]
    assert len(cors_middlewares) == 1
    assert "http://localhost:5173" in cors_middlewares[0].kwargs["allow_origins"]
