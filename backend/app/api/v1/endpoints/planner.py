from datetime import datetime, time, timezone

from fastapi import APIRouter, Depends, status
from pydantic import Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_session
from app.domain.enums import TaskPriority, TaskStatus
from app.models.task import Task
from app.models.user import User
from app.schemas.common import ORMModel

router = APIRouter()


class PlannerSession(ORMModel):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    phase: str = Field(min_length=1, max_length=80)
    title: str = Field(min_length=1, max_length=180)
    description: str = Field(default="", max_length=4000)
    duration_minutes: int = Field(ge=1, le=720)


class PlannerSaveRequest(ORMModel):
    sessions: list[PlannerSession] = Field(min_length=1)


class PlannerSaveResponse(ORMModel):
    status: str
    message: str
    saved_count: int

from fastapi import HTTPException
from pydantic import BaseModel
from datetime import date
# Убедись, что импорт функции генерации остался на месте!
from app.services.ai_planner import generate_study_plan 

class GeneratePlanRequest(BaseModel):
    topic: str
    goal: str
    start_date: date
    end_date: date
    minutes_per_day: int

@router.post("/generate")
async def create_ai_plan(request: GeneratePlanRequest):
    try:
        plan_data = await generate_study_plan(
            topic=request.topic,
            goal=request.goal,
            start_date=request.start_date,
            end_date=request.end_date,
            minutes_per_day=request.minutes_per_day
        )
        return {"status": "success", "data": plan_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")


@router.post("/save", response_model=PlannerSaveResponse, status_code=status.HTTP_201_CREATED)
async def save_generated_plan(
    payload: PlannerSaveRequest,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> PlannerSaveResponse:
    tasks = [
        Task(
            user_id=current_user.id,
            title=planner_session.title,
            description=(
                f"{planner_session.description}\n\n"
                f"Phase: {planner_session.phase}\n"
                f"Duration: {planner_session.duration_minutes} minutes"
            ).strip(),
            course="AI Study Plan",
            deadline=datetime.combine(
                datetime.fromisoformat(planner_session.date).date(),
                time.min,
                tzinfo=timezone.utc,
            ),
            priority=TaskPriority.medium,
            status=TaskStatus.todo,
        )
        for planner_session in payload.sessions
    ]

    session.add_all(tasks)
    await session.commit()

    return PlannerSaveResponse(
        status="success",
        message="Study plan saved to tasks.",
        saved_count=len(tasks),
    )
