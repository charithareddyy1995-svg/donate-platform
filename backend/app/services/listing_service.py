from typing import Any

from sqlalchemy import or_, select

from app.database import SessionLocal
from app.models.listing import Listing

def _to_public(item: Listing) -> dict[str, Any]:
    return {
        "id": item.id,
        "type": item.type,
        "title": item.title,
        "category": item.category,
        "badge": item.badge,
        "area": item.area,
        "city": item.city,
        "pickup_window": item.pickup_window,
        "status": item.status,
        "image_url": item.image_url,
    }

def _to_matched(item: Listing) -> dict[str, Any]:
    return {
        **_to_public(item),
        "owner_contact": item.owner_email,
        "claimed_by": item.claimed_by,
        "private_address": item.private_address,
        "donor_lat": item.donor_lat,
        "donor_lng": item.donor_lng,
        "claimer_lat": item.claimer_lat,
        "claimer_lng": item.claimer_lng,
        "donor_notified": item.donor_notified,
    }

def list_public_listings(
    listing_type: str | None = None,
    category: str | None = None,
    q: str | None = None,
) -> list[dict[str, Any]]:
    stmt = select(Listing).order_by(Listing.created_at.desc(), Listing.id.desc())
    if listing_type:
        stmt = stmt.where(Listing.type == listing_type)
    if category:
        stmt = stmt.where(Listing.category.ilike(category.strip()))
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Listing.title.ilike(pattern),
                Listing.category.ilike(pattern),
                Listing.area.ilike(pattern),
            )
        )
    with SessionLocal() as db:
        return [_to_public(row) for row in db.scalars(stmt).all()]

def list_my_listings(owner_email: str, listing_type: str) -> list[dict[str, Any]]:
    stmt = (
        select(Listing)
        .where(Listing.owner_email == owner_email, Listing.type == listing_type)
        .order_by(Listing.created_at.desc(), Listing.id.desc())
    )
    with SessionLocal() as db:
        return [_to_matched(row) for row in db.scalars(stmt).all()]

def list_my_claims(claimer_email: str) -> list[dict[str, Any]]:
    stmt = (
        select(Listing)
        .where(Listing.claimed_by == claimer_email)
        .order_by(Listing.created_at.desc(), Listing.id.desc())
    )
    with SessionLocal() as db:
        return [_to_matched(row) for row in db.scalars(stmt).all()]

def create_listing(
    *,
    owner_email: str,
    listing_type: str,
    title: str,
    category: str,
    area: str,
    city: str,
    private_address: str,
    pickup_window: str = "Today, 5:00 PM - 7:00 PM",
    donor_lat: float | None = None,
    donor_lng: float | None = None,
    badge: str = "",
) -> dict[str, Any]:
    default_badge = "Good Condition" if listing_type == "donation" else "Needed Soon"
    record = Listing(
        owner_email=owner_email,
        type=listing_type,
        title=title.strip(),
        category=category.strip(),
        badge=badge.strip() or default_badge,
        area=area.strip(),
        city=city.strip(),
        pickup_window=pickup_window.strip() or "Today, 5:00 PM - 7:00 PM",
        status="Open",
        image_url="",
        private_address=private_address.strip(),
        donor_lat=donor_lat,
        donor_lng=donor_lng,
    )
    with SessionLocal() as db:
        db.add(record)
        db.commit()
        db.refresh(record)
        return _to_public(record)

def claim_listing(listing_id: int, claimer_email: str) -> dict[str, Any]:
    with SessionLocal() as db:
        stmt = select(Listing).where(Listing.id == listing_id).with_for_update()
        item = db.scalar(stmt)
        if not item:
            raise LookupError("Listing not found")
        if item.owner_email == claimer_email:
            raise ValueError("You cannot claim your own listing")
        if item.status != "Open":
            raise FileExistsError("Already claimed")

        item.status = "Claimed"
        item.claimed_by = claimer_email
        item.donor_notified = True
        db.commit()
        db.refresh(item)
        return _to_matched(item)

def update_live_location(listing_id: int, user_email: str, lat: float, lng: float) -> dict[str, Any]:
    with SessionLocal() as db:
        item = db.scalar(select(Listing).where(Listing.id == listing_id))
        if not item:
            raise LookupError("Listing not found")
        if user_email == item.owner_email:
            item.donor_lat = lat
            item.donor_lng = lng
        elif user_email == item.claimed_by:
            item.claimer_lat = lat
            item.claimer_lng = lng
        else:
            raise PermissionError("Not authorized for this listing")
        db.commit()
        db.refresh(item)
        return _to_matched(item)
