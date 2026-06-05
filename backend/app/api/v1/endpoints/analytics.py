from datetime import UTC, date, datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_analytics_service, get_current_user, get_session
from app.domain.enums import TaskStatus
from app.models.task import Task
from app.models.user import User
from app.schemas.analytics import ProductivitySummary, TaskAnalyticsSummary
from app.services.analytics_service import AnalyticsService

router = APIRouter()


@router.get("/summary", response_model=TaskAnalyticsSummary)
async def task_summary(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> TaskAnalyticsSummary:
    total_result = await session.execute(
        select(func.count(Task.id)).where(Task.user_id == current_user.id)
    )
    completed_result = await session.execute(
        select(func.count(Task.id)).where(
            Task.user_id == current_user.id,
            Task.status == TaskStatus.completed,
        )
    )

    total_tasks = int(total_result.scalar() or 0)
    completed_tasks = int(completed_result.scalar() or 0)
    pending_tasks = total_tasks - completed_tasks
    completion_percentage = round((completed_tasks / total_tasks) * 100, 1) if total_tasks else 0.0

    return TaskAnalyticsSummary(
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        completion_percentage=completion_percentage,
    )


@router.get("/productivity", response_model=ProductivitySummary)
async def productivity_summary(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    analytics_service: AnalyticsService = Depends(get_analytics_service),
) -> ProductivitySummary:
    resolved_end = end_date or datetime.now(UTC).date()
    resolved_start = start_date or resolved_end - timedelta(days=6)
    return await analytics_service.productivity_summary(
        current_user.id, resolved_start, resolved_end
    )
