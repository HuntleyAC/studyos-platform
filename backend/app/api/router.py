from fastapi import APIRouter

from app.api.v1.endpoints import analytics, auth, planner, study_plans, tasks, users

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
api_router.include_router(planner.router, prefix="/planner", tags=["planner"])
api_router.include_router(study_plans.router, prefix="/study-plans", tags=["study plans"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
