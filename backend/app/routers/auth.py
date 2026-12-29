from datetime import datetime, timezone
import re
import secrets
import time
from typing import Literal

import jwt
from fastapi import APIRouter, HTTPException, status
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from sqlmodel import Session, select

from app.config import settings
from app.db import get_engine
from app.models.db_models import AuthRateLimitRecord, OtpCodeRecord
from app.models.schemas import (
    AuthResponse,
    AuthUser,
    GoogleAuthRequest,
    SendOtpRequest,
    SendOtpResponse,
    VerifyOtpRequest,
)
from app.services.email_service import send_otp_email

router = APIRouter(prefix="/auth", tags=["auth"])

_EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
RATE_LIMIT_MAX_REQUESTS = 3
RATE_LIMIT_MAX_IP_REQUESTS = 15
RATE_LIMIT_WINDOW_SECONDS = 15 * 60
MAX_OTP_VERIFY_ATTEMPTS = 5

# In-memory rate-limit sliding windows (ephemeral per-instance throttling)
_otp_rate_limit_store: dict[str, list[float]] = {}
_ip_rate_limit_store: dict[str, list[float]] = {}


def _get_otp_engine():
    return get_engine()


def _save_otp_record(email: str, otp_code: str, expires_at: float, failed_attempts: int = 0) -> None:
    with Session(_get_otp_engine()) as session:
        row = session.exec(select(OtpCodeRecord).where(OtpCodeRecord.email == email)).first()
        if row is None:
            row = OtpCodeRecord(
                email=email,
                otp_code=otp_code,
                expires_at=expires_at,
                failed_attempts=failed_attempts,
            )
        else:
            row.otp_code = otp_code
            row.expires_at = expires_at
            row.failed_attempts = failed_attempts
        session.add(row)
        session.commit()


def _get_otp_record(email: str) -> tuple[str, float, int] | None:
    with Session(_get_otp_engine()) as session:
        row = session.exec(select(OtpCodeRecord).where(OtpCodeRecord.email == email)).first()
        if row is None:
            return None
        return (row.otp_code, row.expires_at, row.failed_attempts)


def _delete_otp_record(email: str) -> None:
    with Session(_get_otp_engine()) as session:
        row = session.exec(select(OtpCodeRecord).where(OtpCodeRecord.email == email)).first()
        if row is not None:
            session.delete(row)
            session.commit()


def _normalize_email(raw_email: str) -> str:
    email = raw_email.strip().lower()
    if not _EMAIL_REGEX.match(email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid email address.",
        )
    return email


def _create_session_token(
    email: str,
    name: str,
    provider: Literal["email_otp", "google"],
    preferred_lang: str = "en",
) -> str:
    now = int(time.time())
    payload = {
        "sub": email,
        "email": email,
        "name": name,
        "preferred_lang": preferred_lang,
        "provider": provider,
        "iat": now,
        "exp": now + settings.jwt_expiry_hours * 3600,
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def reset_auth_stores() -> None:
    """Clear rate-limit stores (used by tests)."""
    _otp_rate_limit_store.clear()
    _ip_rate_limit_store.clear()
    try:
        with Session(_get_otp_engine()) as session:
            for row in session.exec(select(AuthRateLimitRecord)).all():
                session.delete(row)
            session.commit()
    except Exception:
        pass


def _get_rate_limit_timestamps(session: Session, rate_key: str, now: float) -> list[float]:
    row = session.exec(
        select(AuthRateLimitRecord).where(AuthRateLimitRecord.rate_key == rate_key)
    ).first()
    if row is None:
        return []
    fresh = [ts for ts in (row.timestamps or []) if now - ts < RATE_LIMIT_WINDOW_SECONDS]
    if len(fresh) != len(row.timestamps or []):
        if fresh:
            row.timestamps = fresh
            row.updated_at = datetime.now(timezone.utc)
            session.add(row)
        else:
            session.delete(row)
        session.commit()
    return fresh


def _record_rate_limit_hit(session: Session, rate_key: str, timestamps: list[float], now: float) -> None:
    updated = [*timestamps, now]
    row = session.exec(
        select(AuthRateLimitRecord).where(AuthRateLimitRecord.rate_key == rate_key)
    ).first()
    if row is None:
        row = AuthRateLimitRecord(rate_key=rate_key, timestamps=updated)
    else:
        row.timestamps = updated
        row.updated_at = datetime.now(timezone.utc)
    session.add(row)
    session.commit()


def _purge_expired_stores(now: float) -> None:
    """Evict expired OTPs and sliding-window rate-limit records."""
    with Session(_get_otp_engine()) as session:
        expired_rows = session.exec(
            select(OtpCodeRecord).where(OtpCodeRecord.expires_at < now)
        ).all()
        for row in expired_rows:
            session.delete(row)
        if expired_rows:
            session.commit()


def check_ip_otp_rate_limit(client_ip: str) -> None:
    """Enforce per-IP sliding-window throttling on OTP send requests."""
    if not client_ip:
        return
    now = time.time()
    _purge_expired_stores(now)
    rate_key = f"ip:{client_ip}"
    with Session(_get_otp_engine()) as session:
        recent = _get_rate_limit_timestamps(session, rate_key, now)
        if len(recent) >= RATE_LIMIT_MAX_IP_REQUESTS:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many verification requests from this network. Please try again later.",
            )
        _record_rate_limit_hit(session, rate_key, recent, now)


@router.post("/send-otp", response_model=SendOtpResponse)
def send_otp(payload: SendOtpRequest) -> SendOtpResponse:
    """Generate a 6-digit OTP with 5-minute expiry and enforce rate limiting."""
    email = _normalize_email(payload.email)
    now = time.time()
    _purge_expired_stores(now)
    rate_key = f"email:{email}"

    with Session(_get_otp_engine()) as session:
        recent_attempts = _get_rate_limit_timestamps(session, rate_key, now)
        if len(recent_attempts) >= RATE_LIMIT_MAX_REQUESTS:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many OTP requests. Please wait 15 minutes before trying again.",
            )

    otp_code = f"{secrets.randbelow(1_000_000):06d}"
    expires_at = now + settings.otp_expiry_minutes * 60

    try:
        send_otp_email(email, otp_code, expiry_minutes=settings.otp_expiry_minutes)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    _save_otp_record(email, otp_code, expires_at, 0)
    with Session(_get_otp_engine()) as session:
        recent_attempts = _get_rate_limit_timestamps(session, rate_key, now)
        _record_rate_limit_hit(session, rate_key, recent_attempts, now)

    return SendOtpResponse(
        message="Verification code sent to your email.",
        expires_in_minutes=settings.otp_expiry_minutes,
    )


@router.post("/verify-otp", response_model=AuthResponse)
def verify_otp(payload: VerifyOtpRequest) -> AuthResponse:
    """Verify a 6-digit email OTP and issue a signed HS256 JWT session token."""
    email = _normalize_email(payload.email)
    record = _get_otp_record(email)

    if record is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active verification code found. Please request a new OTP.",
        )

    expected_otp, expires_at, failed_attempts = record
    if time.time() > expires_at:
        _delete_otp_record(email)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your verification code has expired. Please request a new OTP.",
        )

    if not secrets.compare_digest(payload.otp, expected_otp):
        next_attempts = failed_attempts + 1
        if next_attempts >= MAX_OTP_VERIFY_ATTEMPTS:
            _delete_otp_record(email)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many incorrect OTP attempts. Please request a new verification code.",
            )
        _save_otp_record(email, expected_otp, expires_at, next_attempts)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid verification code. Please check and try again.",
        )

    _delete_otp_record(email)
    display_name = email.split("@", 1)[0]
    token = _create_session_token(
        email=email,
        name=display_name,
        provider="email_otp",
        preferred_lang="en",
    )

    return AuthResponse(
        access_token=token,
        user=AuthUser(
            email=email,
            name=display_name,
            preferred_lang="en",
            provider="email_otp",
        ),
    )


@router.post("/google", response_model=AuthResponse)
def google_sign_in(payload: GoogleAuthRequest) -> AuthResponse:
    """Verify a Google ID token and issue a signed HS256 JWT session token."""
    if not settings.google_client_id or settings.google_client_id.startswith("your-"):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google Sign-In is not configured on this server.",
        )

    try:
        id_info = google_id_token.verify_oauth2_token(
            payload.id_token,
            google_requests.Request(),
            settings.google_client_id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google ID token.",
        ) from exc

    email = id_info.get("email")
    if not email or not id_info.get("email_verified", False):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google account email is missing or unverified.",
        )

    name = id_info.get("name") or email.split("@", 1)[0]
    preferred_lang = "en"
    token = _create_session_token(
        email=email,
        name=name,
        provider="google",
        preferred_lang=preferred_lang,
    )

    return AuthResponse(
        access_token=token,
        user=AuthUser(
            email=email,
            name=name,
            preferred_lang=preferred_lang,
            provider="google",
        ),
    )

