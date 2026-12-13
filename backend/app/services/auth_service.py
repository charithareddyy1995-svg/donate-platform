import base64
import hashlib
import hmac
import json
import re
import secrets
import time
from typing import Any

from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError

from app.config import settings
from app.database import SessionLocal
from app.models.user import User

_OTP_STORE: dict[str, tuple[str, int]] = {}

def normalize_identifier(raw: str) -> tuple[str, str | None, str | None]:
    val = raw.strip().lower()
    if "@" in val:
        return val, val, None
    digits = re.sub(r"\D", "", val)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) != 10:
        raise ValueError("Enter a valid email or 10-digit phone number")
    phone = f"+91{digits}"
    return phone, None, phone

def _hash_password(password: str, salt: str | None = None) -> str:
    clean_pw = password.strip()
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", clean_pw.encode("utf-8"), salt.encode("utf-8"), 120_000)
    return f"{salt}${digest.hex()}"

def _verify_password(password: str, stored: str) -> bool:
    if "$" not in stored:
        return False
    salt, expected_hex = stored.split("$", 1)
    actual = _hash_password(password, salt).split("$", 1)[1]
    return hmac.compare_digest(actual, expected_hex)

def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")

def create_access_token(account_id: str, name: str, ttl_seconds: int = 86400) -> str:
    header = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = _b64(
        json.dumps(
            {"sub": account_id, "name": name, "exp": int(time.time()) + ttl_seconds},
            separators=(",", ":"),
        ).encode()
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    sig = _b64(hmac.new(settings.jwt_secret.encode("utf-8"), signing_input, hashlib.sha256).digest())
    return f"{header}.{payload}.{sig}"

def verify_access_token(token: str) -> dict[str, Any]:
    parts = token.split(".")
    if len(parts) != 3:
        raise ValueError("Malformed token")
    header, payload, sig = parts
    signing_input = f"{header}.{payload}".encode("ascii")
    expected = _b64(hmac.new(settings.jwt_secret.encode("utf-8"), signing_input, hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expected):
        raise ValueError("Invalid signature")
    padded = payload + "=" * (-len(payload) % 4)
    claims = json.loads(base64.urlsafe_b64decode(padded))
    if claims.get("exp", 0) < int(time.time()):
        raise ValueError("Token expired")
    return claims

def request_otp(identifier: str) -> dict[str, str]:
    account_id, _, _ = normalize_identifier(identifier)
    code = f"{secrets.randbelow(900000) + 100000}"
    _OTP_STORE[account_id] = (code, int(time.time()) + 300)
    print(f"[DEV OTP] {account_id} -> {code}")
    return {"message": "OTP sent", "dev_otp": code}

def _check_otp(account_id: str, otp: str) -> None:
    record = _OTP_STORE.get(account_id)
    if not record:
        raise PermissionError("Request an OTP first")
    expected_code, expires_at = record
    if int(time.time()) > expires_at:
        _OTP_STORE.pop(account_id, None)
        raise PermissionError("OTP expired")
    if not hmac.compare_digest(otp.strip(), expected_code):
        raise PermissionError("Invalid OTP")
    _OTP_STORE.pop(account_id, None)

def register_user(identifier: str, password: str, name: str, otp: str = "") -> dict[str, Any]:
    account_id, email, phone = normalize_identifier(identifier)
    if otp.strip():
        _check_otp(account_id, otp)
    display_name = name.strip() or (email.split("@")[0] if email else f"User {account_id[-4:]}")
    with SessionLocal() as db:
        user = User(
            account_id=account_id,
            email=email,
            phone=phone,
            name=display_name,
            password_hash=_hash_password(password),
        )
        db.add(user)
        try:
            db.commit()
        except IntegrityError as exc:
            db.rollback()
            raise FileExistsError("Account already exists. Please switch to Login.") from exc
    return {
        "email": account_id,
        "name": display_name,
        "access_token": create_access_token(account_id, display_name),
    }

def login_user(identifier: str, password: str = "", otp: str = "") -> dict[str, Any]:
    account_id, email, phone = normalize_identifier(identifier)
    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(
                or_(
                    User.account_id == account_id,
                    User.email == email if email else False,
                    User.phone == phone if phone else False,
                )
            )
        )
        if not user:
            raise PermissionError("Account not found. Please create an account first.")
        if otp.strip():
            _check_otp(account_id, otp)
        elif not password.strip() or not _verify_password(password, user.password_hash):
            raise PermissionError("Incorrect password. Please try again.")
        return {
            "email": user.account_id,
            "name": user.name,
            "access_token": create_access_token(user.account_id, user.name),
        }

def reset_user_password(identifier: str, otp: str, new_password: str) -> dict[str, str]:
    account_id, email, phone = normalize_identifier(identifier)
    _check_otp(account_id, otp)
    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(
                or_(
                    User.account_id == account_id,
                    User.email == email if email else False,
                    User.phone == phone if phone else False,
                )
            )
        )
        if not user:
            raise LookupError("Account not found")
        user.password_hash = _hash_password(new_password)
        db.commit()
    return {"message": "Password reset successful. You can now login."}
