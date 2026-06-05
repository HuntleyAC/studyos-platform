from enum import StrEnum


class TaskPriority(StrEnum):
    low = "low"
    medium = "medium"
    high = "high"
    urgent = "urgent"


class TaskStatus(StrEnum):
    todo = "todo"
    in_progress = "in_progress"
    completed = "completed"
    archived = "archived"


class StudyPlanStatus(StrEnum):
    draft = "draft"
    active = "active"
    completed = "completed"


class ProductivityEventType(StrEnum):
    focus_session = "focus_session"
    break_session = "break_session"
    task_completed = "task_completed"
