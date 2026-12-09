import time

import jwt
import pytest
from fastapi import HTTPException

from app.config import settings
from app.main import app
from app.models.schemas import GoogleAuthRequest, SendOtpRequest, VerifyOtpRequest
from app.routers import auth as auth_router


@pytest.fixture(autouse=True)
def _clean_auth_stores() -> None:
    auth_router.reset_auth_stores()


def test_valid_otp_and_jwt_issuance() -> None:
    email = "gardener@example.com"
    send_res = auth_router.send_otp(SendOtpRequest(email=email))
    assert send_res.expires_in_minutes == settings.otp_expiry_minutes

    otp_code, _, _ = auth_router._otp_store[email]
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
    assert email not in auth_router._otp_store


def test_expired_otp_rejected() -> None:
    email = "expired@example.com"
    auth_router.send_otp(SendOtpRequest(email=email))
    otp_code, _, _ = auth_router._otp_store[email]

    # Force expiry into the past
    auth_router._otp_store[email] = (otp_code, time.time() - 10, 0)

    with pytest.raises(HTTPException) as exc_info:
        auth_router.verify_otp(VerifyOtpRequest(email=email, otp=otp_code))
    assert exc_info.value.status_code == 400
    assert "expired" in exc_info.value.detail.lower()


def test_invalid_otp_rejected() -> None:
    email = "wrong@example.com"
    auth_router.send_otp(SendOtpRequest(email=email))
    otp_code, _, _ = auth_router._otp_store[email]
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

