from datetime import date, datetime

from pydantic import Field, model_validator

from app.domain.enums import StudyPlanStatus
from app.schemas.common import ORMModel


class StudyPlanGenerateRequest(ORMModel):
    title: str = Field(min_length=1, max_length=180)
    goal: str = Field(min_length=5)
    starts_on: date
    ends_on: date
    task_id: str | None = None
    available_minutes_per_day: int = Field(default=90, ge=15, le=720)

    @model_validator(mode="after")
    def validate_dates(self) -> "StudyPlanGenerateRequest":
        if self.ends_on < self.starts_on:
            raise ValueError("ends_on must be on or after starts_on")
        return self


class StudyPlanRead(ORMModel):
    id: str
    user_id: str
    task_id: str | None
    title: str
    goal: str
    starts_on: date
    ends_on: date
    status: StudyPlanStatus
    plan: list[dict]
    created_at: datetime
    updated_at: datetime
