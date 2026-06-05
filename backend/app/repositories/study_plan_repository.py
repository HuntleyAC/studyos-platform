from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.study_plan import StudyPlan


class StudyPlanRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_for_user(self, user_id: str) -> list[StudyPlan]:
        result = await self.session.execute(
            select(StudyPlan).where(StudyPlan.user_id == user_id).order_by(StudyPlan.created_at.desc())
        )
        return list(result.scalars().all())

    async def create(self, study_plan: StudyPlan) -> StudyPlan:
        self.session.add(study_plan)
        await self.session.commit()
        await self.session.refresh(study_plan)
        return study_plan
