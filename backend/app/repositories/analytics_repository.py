from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.enums import ProductivityEventType, TaskStatus
from app.models.productivity_event import ProductivityEvent
from app.models.task import Task


class AnalyticsRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def count_completed_tasks(self, user_id: str, start_at: datetime, end_at: datetime) -> int:
        result = await self.session.execute(
            select(func.count(Task.id)).where(
                Task.user_id == user_id,
                Task.status == TaskStatus.completed,
                Task.updated_at >= start_at,
                Task.updated_at <= end_at,
            )
        )
        return int(result.scalar() or 0)

    async def sum_minutes(
        self,
        user_id: str,
        event_type: ProductivityEventType,
        start_at: datetime,
        end_at: datetime,
    ) -> int:
        result = await self.session.execute(
            select(func.coalesce(func.sum(ProductivityEvent.duration_minutes), 0)).where(
                ProductivityEvent.user_id == user_id,
                ProductivityEvent.event_type == event_type,
                ProductivityEvent.occurred_at >= start_at,
                ProductivityEvent.occurred_at <= end_at,
            )
        )
        return int(result.scalar() or 0)

    async def count_active_days(self, user_id: str, start_at: datetime, end_at: datetime) -> int:
        result = await self.session.execute(
            select(func.count(func.distinct(func.date(ProductivityEvent.occurred_at)))).where(
                ProductivityEvent.user_id == user_id,
                ProductivityEvent.occurred_at >= start_at,
                ProductivityEvent.occurred_at <= end_at,
            )
        )
        return int(result.scalar() or 0)
