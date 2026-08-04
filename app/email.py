import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from .config import settings
from .logging_config import logger


def send_email(to_email: str, subject: str, html_body: str):
    if not settings.smtp_host or not settings.smtp_user:
        logger.warning("SMTP not configured, skipping email send")
        return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = settings.smtp_user
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.starttls()
            server.login(settings.smtp_user, settings.smtp_password)
            server.sendmail(settings.smtp_user, to_email, msg.as_string())
        logger.info(f"Email sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {e}")
        return False


def send_reset_email(to_email: str, reset_token: str):
    subject = "Social Plus - Password Reset"
    html_body = f"""
    <html>
    <body>
        <h2>Password Reset Request</h2>
        <p>You requested a password reset. Use the token below to reset your password:</p>
        <p><strong>{reset_token}</strong></p>
        <p>This token expires in 15 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
    </body>
    </html>
    """
    return send_email(to_email, subject, html_body)
