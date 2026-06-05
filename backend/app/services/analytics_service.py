from datetime import UTC, date, datetime, time

from app.domain.enums import ProductivityEventType
from app.repositories.analytics_repository import AnalyticsRepository
from app.schemas.analytics import ProductivitySummary


class AnalyticsService:
    def __init__(self, analytics: AnalyticsRepository) -> None:
        self.analytics = analytics

    async def productivity_summary(
        self, user_id: str, start_date: date, end_date: date
    ) -> ProductivitySummary:
        start_at = datetime.combine(start_date, time.min, tzinfo=UTC)
        end_at = datetime.combine(end_date, time.max, tzinfo=UTC)

        completed_tasks = await self.analytics.count_completed_tasks(user_id, start_at, end_at)
        focus_minutes = await self.analytics.sum_minutes(
            user_id, ProductivityEventType.focus_session, start_at, end_at
        )
        break_minutes = await self.analytics.sum_minutes(
            user_id, ProductivityEventType.break_session, start_at, end_at
        )
        active_days = await self.analytics.count_active_days(user_id, start_at, end_at)

        return ProductivitySummary(
            start_date=start_date,
            end_date=end_date,
            completed_tasks=completed_tasks,
            focus_minutes=focus_minutes,
            break_minutes=break_minutes,
            active_days=active_days,
        )
