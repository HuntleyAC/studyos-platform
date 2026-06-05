from fastapi import APIRouter, Depends, status

from app.api.deps import get_current_user, get_study_plan_service
from app.models.user import User
from app.schemas.study_plan import StudyPlanGenerateRequest, StudyPlanRead
from app.services.study_plan_service import StudyPlanService

router = APIRouter()


@router.get("", response_model=list[StudyPlanRead])
async def list_study_plans(
    current_user: User = Depends(get_current_user),
    study_plan_service: StudyPlanService = Depends(get_study_plan_service),
) -> list[StudyPlanRead]:
    return await study_plan_service.list_study_plans(current_user.id)


@router.post("/generate", response_model=StudyPlanRead, status_code=status.HTTP_201_CREATED)
async def generate_study_plan(
    payload: StudyPlanGenerateRequest,
    current_user: User = Depends(get_current_user),
    study_plan_service: StudyPlanService = Depends(get_study_plan_service),
) -> StudyPlanRead:
    return await study_plan_service.generate_study_plan(current_user.id, payload)
