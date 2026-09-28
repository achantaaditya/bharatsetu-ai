"""
BharatSetu AI - Python OTP Service

Cryptographically secure OTP generation, salted HMAC-SHA256 hashing,
rate limiting, attempt limit enforcement, and verification lifecycle.
"""

import hmac
import hashlib
import secrets
import re
from datetime import datetime, timezone, timedelta
from typing import Tuple, Optional
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.otp import OTPVerification
from app.services.sms_service import get_sms_provider

OTP_EXPIRY_MINUTES = 5
MAX_VERIFICATION_ATTEMPTS = 5
RESEND_COOLDOWN_SECONDS = 60
MAX_SENDS_PER_15MIN = 5

def normalize_indian_mobile(mobile: str) -> Optional[str]:
    if not mobile or not isinstance(mobile, str):
        return None
    digits = re.sub(r"\D", "", mobile)
    if len(digits) == 10:
        ten_digit = digits
    elif len(digits) == 11 and digits.startswith("0"):
        ten_digit = digits[1:]
    elif len(digits) == 12 and digits.startswith("91"):
        ten_digit = digits[2:]
    else:
        return None

    if not re.match(r"^[6-9]\d{9}$", ten_digit):
        return None
    return f"+91{ten_digit}"

def mask_mobile(mobile: str) -> str:
    return "+91 XXXXX XXXXX"

def generate_secure_otp() -> str:
    """Generate cryptographically secure 6-digit OTP using secrets module."""
    val = secrets.randbelow(900000) + 100000
    return str(val)

def hash_otp(mobile: str, otp: str, salt: str) -> str:
    secret = settings.JWT_SECRET.encode("utf-8")
    message = f"{mobile}:{otp}:{salt}".encode("utf-8")
    return hmac.new(secret, message, hashlib.sha256).hexdigest()

def create_and_send_otp(db: Session, mobile_raw: str, client_ip: str = "127.0.0.1") -> Tuple[bool, str, int, int]:
    """
    Returns (success, message, expires_in_seconds, resend_after_seconds)
    """
    mobile = normalize_indian_mobile(mobile_raw)
    if not mobile:
        return False, "Please enter a valid Indian mobile number.", 0, 0

    now = datetime.now(timezone.utc)
    window_15m = now - timedelta(minutes=15)

    # Rate limit: Max 5 sends per 15 minutes
    recent_count = db.query(OTPVerification).filter(
        OTPVerification.mobile == mobile,
        OTPVerification.created_at >= window_15m
    ).count()

    if recent_count >= MAX_SENDS_PER_15MIN:
        return False, "Too many OTP requests. Please try again later.", 0, 0

    # Cooldown check
    last_record = db.query(OTPVerification).filter(
        OTPVerification.mobile == mobile
    ).order_by(OTPVerification.created_at.desc()).first()

    if last_record and not last_record.verified:
        elapsed = (now - last_record.created_at.replace(tzinfo=timezone.utc)).total_seconds()
        if elapsed < RESEND_COOLDOWN_SECONDS:
            remaining = int(RESEND_COOLDOWN_SECONDS - elapsed)
            return False, f"Please wait {remaining} seconds before requesting a new OTP.", 0, remaining

    # Generate OTP
    sms_provider = get_sms_provider()
    is_demo = settings.DEMO_MODE and sms_provider.name == "mock"
    otp = "123456" if is_demo else generate_secure_otp()

    salt = secrets.token_hex(16)
    otp_hash_val = hash_otp(mobile, otp, salt)
    expires_at = now + timedelta(minutes=OTP_EXPIRY_MINUTES)

    record = OTPVerification(
        mobile=mobile,
        otp_hash=otp_hash_val,
        salt=salt,
        expires_at=expires_at,
        attempts=0,
        verified=False
    )
    db.add(record)
    db.commit()

    # Dispatch via SMS provider
    try:
        sms_result = sms_provider.send_otp(mobile, otp)
        if not sms_result.get("success") and not is_demo:
            return False, "We couldn't send the OTP right now. Please try again.", 0, 0
    except Exception:
        if not is_demo:
            return False, "We couldn't send the OTP right now. Please try again.", 0, 0

    return True, "OTP sent successfully", OTP_EXPIRY_MINUTES * 60, RESEND_COOLDOWN_SECONDS

def verify_submitted_otp(db: Session, mobile_raw: str, candidate_otp: str) -> Tuple[bool, str]:
    """
    Verifies candidate OTP.
    Returns (success, error_message)
    """
    mobile = normalize_indian_mobile(mobile_raw)
    if not mobile:
        return False, "Please enter a valid Indian mobile number."

    candidate = (candidate_otp or "").strip()
    if len(candidate) != 6 or not candidate.isdigit():
        return False, "Incorrect OTP. Please try again."

    now = datetime.now(timezone.utc)
    record = db.query(OTPVerification).filter(
        OTPVerification.mobile == mobile,
        OTPVerification.verified == False
    ).order_by(OTPVerification.created_at.desc()).first()

    if not record:
        return False, "This OTP has expired. Please request a new OTP."

    record_exp = record.expires_at.replace(tzinfo=timezone.utc) if record.expires_at.tzinfo is None else record.expires_at
    if now > record_exp:
        db.delete(record)
        db.commit()
        return False, "This OTP has expired. Please request a new OTP."

    record.attempts += 1
    if record.attempts > MAX_VERIFICATION_ATTEMPTS:
        db.delete(record)
        db.commit()
        return False, "Too many verification attempts. Please request a new OTP."

    candidate_hash = hash_otp(mobile, candidate, record.salt)
    if not hmac.compare_digest(candidate_hash, record.otp_hash):
        db.commit()
        if record.attempts >= MAX_VERIFICATION_ATTEMPTS:
            db.delete(record)
            db.commit()
            return False, "Too many verification attempts. Please request a new OTP."
        return False, "Incorrect OTP. Please try again."

    # Success: mark verified
    record.verified = True
    db.commit()
    return True, ""
