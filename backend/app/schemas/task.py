from datetime import datetime

from pydantic import Field

from app.domain.enums import TaskPriority, TaskStatus
from app.schemas.common import ORMModel


class TaskBase(ORMModel):
    title: str = Field(min_length=1, max_length=180)
    description: str | None = None
    course: str | None = Field(default=None, max_length=120)
    deadline: datetime | None = None
    priority: TaskPriority = TaskPriority.medium
    status: TaskStatus = TaskStatus.todo


class TaskCreate(TaskBase):
    pass


class TaskUpdate(ORMModel):
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = None
    course: str | None = Field(default=None, max_length=120)
    deadline: datetime | None = None
    priority: TaskPriority | None = None
    status: TaskStatus | None = None


class TaskRead(TaskBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
