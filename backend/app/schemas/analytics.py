from datetime import date

from app.schemas.common import ORMModel


class ProductivitySummary(ORMModel):
    start_date: date
    end_date: date
    completed_tasks: int
    focus_minutes: int
    break_minutes: int
    active_days: int


class TaskAnalyticsSummary(ORMModel):
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    completion_percentage: float
