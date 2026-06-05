from fastapi import HTTPException, status

from app.domain.enums import TaskStatus
from app.models.task import Task
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate, TaskUpdate


class TaskService:
    def __init__(self, tasks: TaskRepository) -> None:
        self.tasks = tasks

    async def list_tasks(self, user_id: str) -> list[Task]:
        return await self.tasks.list_for_user(user_id)

    async def create_task(self, user_id: str, payload: TaskCreate) -> Task:
        return await self.tasks.create(Task(user_id=user_id, **payload.model_dump()))

    async def update_task(self, task_id: str, user_id: str, payload: TaskUpdate) -> Task:
        task = await self.tasks.get_for_user(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found.")

        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(task, field, value)
        return await self.tasks.save(task)

    async def toggle_task_status(self, task_id: str, user_id: str) -> Task:
        task = await self.tasks.get_for_user(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found.")

        task.status = TaskStatus.todo if task.status == TaskStatus.completed else TaskStatus.completed
        return await self.tasks.save(task)

    async def delete_task(self, task_id: str, user_id: str) -> None:
        task = await self.tasks.get_for_user(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found.")
        await self.tasks.delete(task)
