from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID

from app.domain.enums import ProductivityEventType
from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class ProductivityEvent(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "productivity_events"

    user_id: Mapped[str] = mapped_column(UUID(as_uuid=False), ForeignKey("users.id"), index=True)
    event_type: Mapped[ProductivityEventType] = mapped_column(
        Enum(ProductivityEventType, name="productivity_event_type"), nullable=False
    )
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    duration_minutes: Mapped[int | None] = mapped_column(Integer)
    label: Mapped[str | None] = mapped_column(String(120))

    user = relationship("User", back_populates="productivity_events")
