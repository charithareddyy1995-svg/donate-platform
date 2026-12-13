from datetime import datetime, timezone

from sqlalchemy import Boolean, CheckConstraint, DateTime, Float, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Listing(Base):
    __tablename__ = "listings"
    __table_args__ = (
        CheckConstraint("type IN ('donation', 'request')", name="ck_listings_type"),
        CheckConstraint("status IN ('Open', 'Claimed')", name="ck_listings_status"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    owner_email: Mapped[str] = mapped_column(
        ForeignKey("users.account_id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    claimed_by: Mapped[str | None] = mapped_column(
        ForeignKey("users.account_id", ondelete="SET NULL"),
        nullable=True,
    )
    type: Mapped[str] = mapped_column(String(20), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[str] = mapped_column(String(40), index=True, nullable=False)
    badge: Mapped[str] = mapped_column(String(40), nullable=False)
    area: Mapped[str] = mapped_column(String(60), nullable=False)
    city: Mapped[str] = mapped_column(String(60), nullable=False)
    pickup_window: Mapped[str] = mapped_column(String(80), default="Today, 5:00 PM - 7:00 PM", nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="Open", nullable=False)
    image_url: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    private_address: Mapped[str] = mapped_column(String(200), nullable=False)
    donor_lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    donor_lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    claimer_lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    claimer_lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    donor_notified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
