from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from .user_schema import UserRead


from .task_schema import TaskItemRead, TaskItemCreate

class TodoCreate(BaseModel):
    title: str
    description: Optional[str] = None
    tasks: Optional[List[TaskItemCreate]] = None


class TodoRead(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    completed: bool
    owner: Optional[UserRead] = None
    tasks: List[TaskItemRead] = []
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None
