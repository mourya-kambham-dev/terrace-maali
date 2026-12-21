import smtplib
import time

import jwt
import pytest
from fastapi import HTTPException
from sqlalchemy.pool import StaticPool
from sqlmodel import SQLModel, create_engine

from app.config import settings
from app.main import app
from app.models.schemas import GoogleAuthRequest, SendOtpRequest, VerifyOtpRequest
from app.routers import auth as auth_router


@pytest.fixture(autouse=True)
def _clean_auth_stores(monkeypatch: pytest.MonkeyPatch) -> None:
    auth_router.reset_auth_stores()
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    monkeypatch.setattr(auth_router, "_get_otp_engine", lambda: engine)


def test_valid_otp_and_jwt_issuance() -> None:
    email = "gardener@example.com"
    send_res = auth_router.send_otp(SendOtpRequest(email=email))
    assert send_res.expires_in_minutes == settings.otp_expiry_minutes

    record = auth_router._get_otp_record(email)
    assert record is not None
    otp_code, _, _ = record
    assert len(otp_code) == 6

    auth_res = auth_router.verify_otp(VerifyOtpRequest(email=email, otp=otp_code))
    assert auth_res.token_type == "bearer"
    assert auth_res.user.email == email
    assert auth_res.user.preferred_lang == "en"
    assert auth_res.user.provider == "email_otp"

    decoded = jwt.decode(
        auth_res.access_token,
        settings.jwt_secret,
        algorithms=[settings.jwt_algorithm],
    )
    assert decoded["sub"] == email
    assert decoded["preferred_lang"] == "en"
    assert auth_router._get_otp_record(email) is None


def test_expired_otp_rejected() -> None:
    email = "expired@example.com"
    auth_router.send_otp(SendOtpRequest(email=email))
    record = auth_router._get_otp_record(email)
    assert record is not None
    otp_code, _, _ = record

    # Force expiry into the past
    auth_router._save_otp_record(email, otp_code, time.time() - 10, 0)

    with pytest.raises(HTTPException) as exc_info:
        auth_router.verify_otp(VerifyOtpRequest(email=email, otp=otp_code))
    assert exc_info.value.status_code == 400
    assert "expired" in exc_info.value.detail.lower()


def test_invalid_otp_rejected() -> None:
    email = "wrong@example.com"
    auth_router.send_otp(SendOtpRequest(email=email))
    record = auth_router._get_otp_record(email)
    assert record is not None
    otp_code, _, _ = record
    wrong_otp = "000000" if otp_code != "000000" else "999999"

    with pytest.raises(HTTPException) as exc_info:
        auth_router.verify_otp(VerifyOtpRequest(email=email, otp=wrong_otp))
    assert exc_info.value.status_code == 401


def test_otp_rate_limiting_blocks_fourth_request() -> None:
    email = "ratelimit@example.com"
    for _ in range(3):
        res = auth_router.send_otp(SendOtpRequest(email=email))
        assert res.expires_in_minutes == settings.otp_expiry_minutes

    with pytest.raises(HTTPException) as exc_info:
        auth_router.send_otp(SendOtpRequest(email=email))
    assert exc_info.value.status_code == 429


def test_google_auth_issues_jwt(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "google_client_id", "real-test-client-id.apps.googleusercontent.com")
    monkeypatch.setattr(
        auth_router.google_id_token,
        "verify_oauth2_token",
        lambda token, req, cid: {
            "email": "terrace@gmail.com",
            "email_verified": True,
            "name": "Terrace Gardener",
        },
    )

    auth_res = auth_router.google_sign_in(GoogleAuthRequest(id_token="fake-google-id-token-123"))
    assert auth_res.user.email == "terrace@gmail.com"
    assert auth_res.user.name == "Terrace Gardener"
    assert auth_res.user.preferred_lang == "en"
    assert auth_res.user.provider == "google"

    decoded = jwt.decode(
        auth_res.access_token,
        settings.jwt_secret,
        algorithms=[settings.jwt_algorithm],
    )
    assert decoded["sub"] == "terrace@gmail.com"
    assert decoded["provider"] == "google"


def test_auth_routes_registered_in_openapi() -> None:
    paths = set(app.openapi()["paths"].keys())
    assert "/auth/send-otp" in paths
    assert "/auth/verify-otp" in paths
    assert "/auth/google" in paths


def test_production_without_email_provider_fails_503(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "app_env", "production")
    monkeypatch.setattr(settings, "resend_api_key", "")
    monkeypatch.setattr(settings, "smtp_host", "")

    with pytest.raises(HTTPException) as exc_info:
        auth_router.send_otp(SendOtpRequest(email="prod@example.com"))
    assert exc_info.value.status_code == 503
    assert auth_router._get_otp_record("prod@example.com") is None


def test_send_otp_uses_resend_when_configured(monkeypatch: pytest.MonkeyPatch) -> None:
    captured: dict[str, object] = {}

    class _FakeResp:
        status_code = 200

    def _fake_post(url: str, headers: dict, json: dict, timeout: int):
        captured["url"] = url
        captured["json"] = json
        return _FakeResp()

    monkeypatch.setattr(settings, "resend_api_key", "re_test_key")
    monkeypatch.setattr("app.services.email_service.requests.post", _fake_post)

    res = auth_router.send_otp(SendOtpRequest(email="resend@example.com"))
    assert res.expires_in_minutes == settings.otp_expiry_minutes
    assert captured["url"] == "https://api.resend.com/emails"
    assert captured["json"]["to"] == ["resend@example.com"]


def test_expired_otp_entries_are_purged_on_next_send() -> None:
    auth_router._save_otp_record("stale@example.com", "123456", time.time() - 30, 0)
    auth_router.send_otp(SendOtpRequest(email="fresh@example.com"))
    assert auth_router._get_otp_record("stale@example.com") is None
    assert auth_router._get_otp_record("fresh@example.com") is not None


def test_smtp_error_returns_503_without_storing_otp(monkeypatch: pytest.MonkeyPatch) -> None:
    def _failing_smtp(*args, **kwargs):
        raise smtplib.SMTPAuthenticationError(535, b"Invalid credentials")

    monkeypatch.setattr(settings, "resend_api_key", "")
    monkeypatch.setattr(settings, "smtp_host", "smtp.gmail.com")
    monkeypatch.setattr("app.services.email_service.smtplib.SMTP", _failing_smtp)

    with pytest.raises(HTTPException) as exc_info:
        auth_router.send_otp(SendOtpRequest(email="smtpfail@example.com"))
    assert exc_info.value.status_code == 503
    assert "smtp" in exc_info.value.detail.lower()
    assert auth_router._get_otp_record("smtpfail@example.com") is None


