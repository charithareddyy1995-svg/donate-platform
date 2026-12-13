from typing import Literal

from fastapi import APIRouter, Header, HTTPException, Query
from pydantic import BaseModel, Field

from app.services.auth_service import verify_access_token
from app.services.listing_service import (
    claim_listing,
    create_listing,
    list_my_claims,
    list_my_listings,
    list_public_listings,
    update_live_location,
)

router = APIRouter(prefix="/listings", tags=["listings"])

class CreateListingIn(BaseModel):
    type: Literal["donation", "request"]
    title: str = Field(min_length=3, max_length=120)
    category: str = Field(min_length=2, max_length=40)
    area: str = Field(min_length=2, max_length=60)
    city: str = Field(min_length=2, max_length=60)
    private_address: str = Field(min_length=5, max_length=200)
    pickup_window: str = Field(default="Today, 5:00 PM - 7:00 PM", max_length=80)
    donor_lat: float | None = None
    donor_lng: float | None = None
    badge: str = Field(default="", max_length=40)

class LocationIn(BaseModel):
    lat: float
    lng: float

def _require_email(authorization: str | None) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.removeprefix("Bearer ").strip()
    try:
        claims = verify_access_token(token)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    return str(claims["sub"])

@router.get("")
def get_listings(
    type: Literal["donation", "request"] | None = Query(default=None),
    category: str | None = Query(default=None),
    q: str | None = Query(default=None),
):
    return list_public_listings(listing_type=type, category=category, q=q)

@router.get("/mine")
def get_my_listings(
    type: Literal["donation", "request"] = Query(...),
    authorization: str | None = Header(default=None),
):
    owner_email = _require_email(authorization)
    return list_my_listings(owner_email=owner_email, listing_type=type)

@router.get("/claims")
def get_my_claims(authorization: str | None = Header(default=None)):
    claimer_email = _require_email(authorization)
    return list_my_claims(claimer_email=claimer_email)

@router.post("", status_code=201)
def post_listing(payload: CreateListingIn, authorization: str | None = Header(default=None)):
    owner_email = _require_email(authorization)
    return create_listing(
        owner_email=owner_email,
        listing_type=payload.type,
        title=payload.title,
        category=payload.category,
        area=payload.area,
        city=payload.city,
        private_address=payload.private_address,
        pickup_window=payload.pickup_window,
        donor_lat=payload.donor_lat,
        donor_lng=payload.donor_lng,
        badge=payload.badge,
    )

@router.post("/{listing_id}/claim")
def post_claim(listing_id: int, authorization: str | None = Header(default=None)):
    claimer_email = _require_email(authorization)
    try:
        return claim_listing(listing_id, claimer_email)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except FileExistsError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

@router.post("/{listing_id}/location")
def post_location(
    listing_id: int,
    payload: LocationIn,
    authorization: str | None = Header(default=None),
):
    user_email = _require_email(authorization)
    try:
        return update_live_location(listing_id, user_email, payload.lat, payload.lng)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
