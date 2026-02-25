from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class TaskItemBase(BaseModel):
    title: str = Field(..., max_length=255)


class TaskItemCreate(TaskItemBase):
    # If provided, this task becomes a subtask
    parent_task_id: Optional[int] = None


class TaskItemUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    completed: Optional[bool] = None


# We need `from __future__ import annotations` or `model_rebuild()` to support self-referencing.
# Using standard forward referencing patterns for Pydantic v2 support.
class TaskItemRead(TaskItemBase):
    id: int
    completed: bool
    todo_id: int
    parent_task_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    # Self-referencing list to return the entire infinite tree of subtasks
    subtasks: List["TaskItemRead"] = []

    class Config:
        orm_mode = True

# Required for Pydantic to resolve the recursive type inside subtasks
TaskItemRead.model_rebuild()
