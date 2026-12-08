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


def send_otp_email(recipient_email: str, otp_code: str, expiry_minutes: int = 5) -> None:
    """Deliver a 6-digit OTP email.

    Prints the rendered email to stdout in local development.
    Swap this implementation with AWS SES (boto3) in Phase 3.
    """
    subject, body = render_otp_email_body(otp_code, expiry_minutes)
    print(
        "\n"
        "================ terraceMaali OTP Email ================\n"
        f"To:      {recipient_email}\n"
        f"Subject: {subject}\n"
        "--------------------------------------------------------\n"
        f"{body}\n"
        "========================================================\n"
    )

