from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field

from app.services.auth_service import (
    login_user,
    register_user,
    request_otp,
    reset_user_password,
    verify_access_token,
)

router = APIRouter(prefix="/auth", tags=["auth"])

class OtpRequestIn(BaseModel):
    identifier: str = Field(min_length=5)

class RegisterIn(BaseModel):
    identifier: str = Field(min_length=5)
    password: str = Field(min_length=6)
    name: str = ""
    otp: str = ""

class LoginIn(BaseModel):
    identifier: str = Field(min_length=5)
    password: str = ""
    otp: str = ""

class ResetPasswordIn(BaseModel):
    identifier: str = Field(min_length=5)
    otp: str = Field(min_length=4)
    new_password: str = Field(min_length=6)

@router.post("/send-otp")
def send_otp(payload: OtpRequestIn):
    try:
        return request_otp(payload.identifier)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

@router.post("/register", status_code=201)
def register(payload: RegisterIn):
    try:
        return register_user(payload.identifier, payload.password, payload.name, payload.otp)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except FileExistsError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

@router.post("/login")
def login(payload: LoginIn):
    try:
        return login_user(payload.identifier, payload.password, payload.otp)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc

@router.post("/reset-password")
def reset_password(payload: ResetPasswordIn):
    try:
        return reset_user_password(payload.identifier, payload.otp, payload.new_password)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

@router.get("/me")
def me(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.removeprefix("Bearer ").strip()
    try:
        claims = verify_access_token(token)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    return {"email": claims["sub"], "name": claims["name"]}
