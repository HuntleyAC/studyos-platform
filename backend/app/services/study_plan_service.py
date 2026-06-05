from datetime import timedelta

from app.domain.enums import StudyPlanStatus
from app.models.study_plan import StudyPlan
from app.repositories.study_plan_repository import StudyPlanRepository
from app.schemas.study_plan import StudyPlanGenerateRequest


class StudyPlanService:
    def __init__(self, study_plans: StudyPlanRepository) -> None:
        self.study_plans = study_plans

    async def list_study_plans(self, user_id: str) -> list[StudyPlan]:
        return await self.study_plans.list_for_user(user_id)

    async def generate_study_plan(self, user_id: str, payload: StudyPlanGenerateRequest) -> StudyPlan:
        plan_items = self._build_initial_plan(payload)
        study_plan = StudyPlan(
            user_id=user_id,
            task_id=payload.task_id,
            title=payload.title,
            goal=payload.goal,
            starts_on=payload.starts_on,
            ends_on=payload.ends_on,
            status=StudyPlanStatus.active,
            plan=plan_items,
        )
        return await self.study_plans.create(study_plan)

    def _build_initial_plan(self, payload: StudyPlanGenerateRequest) -> list[dict]:
        total_days = (payload.ends_on - payload.starts_on).days + 1
        phases = ["Understand", "Practice", "Review", "Test yourself"]
        items: list[dict] = []

        for day_index in range(total_days):
            current_date = payload.starts_on + timedelta(days=day_index)
            phase = phases[min(day_index * len(phases) // total_days, len(phases) - 1)]
            items.append(
                {
                    "date": current_date.isoformat(),
                    "phase": phase,
                    "minutes": payload.available_minutes_per_day,
                    "activities": [
                        f"{phase} the highest-impact material for: {payload.goal}",
                        "Write a short recall summary without notes.",
                        "Mark confusing topics for the next session.",
                    ],
                }
            )

        return items
