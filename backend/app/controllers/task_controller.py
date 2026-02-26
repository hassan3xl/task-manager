from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..models.task_items import TaskItem
from ..models.todos import Todo
from ..schemas import task_schema
from ..models.database import get_session
from app.services.auth_services import get_current_user

router = APIRouter(tags=["tasks"])


@router.post("/todos/{todo_id}/tasks", response_model=task_schema.TaskItemRead, status_code=status.HTTP_201_CREATED)
def create_task_for_todo(
    todo_id: int,
    the_task: task_schema.TaskItemCreate,
    session: Session = Depends(get_session),
    current_user=Depends(get_current_user),
):
    """Add a new task (or subtask) to a specific Todo."""
    # Verify the user owns the Todo
    todo = session.get(Todo, todo_id)
    if not todo or todo.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Todo not found")

    # If it's a subtask, verify the parent task also belongs to this Todo
    if the_task.parent_task_id:
        parent_task = session.get(TaskItem, the_task.parent_task_id)
        if not parent_task or parent_task.todo_id != todo_id:
            raise HTTPException(status_code=400, detail="Invalid parent task ID")

    new_task = TaskItem(
        title=the_task.title,
        todo_id=todo_id,
        parent_task_id=the_task.parent_task_id
    )
    session.add(new_task)
    session.commit()
    session.refresh(new_task)
    return new_task


@router.put("/tasks/{task_id}", response_model=task_schema.TaskItemRead)
def update_task(
    task_id: int,
    get_the_task: task_schema.TaskItemUpdate,
    session: Session = Depends(get_session),
    current_user=Depends(get_current_user)
):
    """Update a task's title or completed status."""
    task = session.get(TaskItem, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    # Verify ownership through the parent Todo
    if task.todo.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = get_the_task.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)

    from datetime import datetime
    task.updated_at = datetime.utcnow()
    
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    session: Session = Depends(get_session),
    current_user=Depends(get_current_user)
):
    """Delete a task and all of its nested subtasks."""
    task = session.get(TaskItem, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    # Verify ownership through the parent Todo
    if task.todo.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    session.delete(task)
    session.commit()
    return None
