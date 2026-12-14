from email.message import EmailMessage
import smtplib

import requests

from app.config import settings


def render_otp_email_body(otp_code: str, expiry_minutes: int) -> tuple[str, str]:
    """Render the English 6-digit OTP email subject and plain-text body."""
    subject = f"Your terraceMaali login code: {otp_code}"
    body = (
        "Hello,\n\n"
        f"Your one-time verification code for terraceMaali is: {otp_code}\n\n"
        f"This code expires in {expiry_minutes} minutes. "
        "If you did not request this code, you can safely ignore this email.\n\n"
        "— terraceMaali"
    )
    return subject, body


def _send_via_resend(recipient_email: str, subject: str, body: str) -> None:
    try:
        response = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {settings.resend_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": settings.email_from,
                "to": [recipient_email],
                "subject": subject,
                "text": body,
            },
            timeout=10,
        )
    except requests.RequestException as exc:
        raise RuntimeError("Unable to reach email service right now.") from exc

    if response.status_code >= 400:
        raise RuntimeError(f"Resend email delivery failed ({response.status_code}).")


def _send_via_smtp(recipient_email: str, subject: str, body: str) -> None:
    msg = EmailMessage()
    msg["From"] = settings.email_from
    msg["To"] = recipient_email
    msg["Subject"] = subject
    msg.set_content(body)

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
            if settings.smtp_use_tls:
                server.starttls()
            if settings.smtp_username:
                server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(msg)
    except (smtplib.SMTPException, OSError) as exc:
        raise RuntimeError("Unable to send verification email via SMTP. Check SMTP settings.") from exc


def send_otp_email(recipient_email: str, otp_code: str, expiry_minutes: int = 5) -> None:
    """Deliver a 6-digit OTP email via Resend or SMTP in production, or stdout in dev."""
    subject, body = render_otp_email_body(otp_code, expiry_minutes)

    if settings.resend_api_key:
        _send_via_resend(recipient_email, subject, body)
        return

    if settings.smtp_host:
        _send_via_smtp(recipient_email, subject, body)
        return

    if settings.app_env.lower() == "production":
        raise RuntimeError(
            "Email OTP provider not configured: set RESEND_API_KEY or SMTP_HOST in production."
        )

    print(
        "\n"
        "================ terraceMaali OTP Email ================\n"
        f"To:      {recipient_email}\n"
        f"Subject: {subject}\n"
        "--------------------------------------------------------\n"
        f"{body}\n"
        "========================================================\n"
    )
