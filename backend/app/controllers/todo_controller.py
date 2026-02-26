from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..models.todos import Todo
from ..schemas import todo_schema
from ..models.database import get_session
from app.services.auth_services import get_current_user

router = APIRouter(tags=["todos"])
    

@router.post("/", response_model=todo_schema.TodoRead, status_code=status.HTTP_201_CREATED)
def create_todo(
    todo_payload: todo_schema.TodoCreate,
    session: Session = Depends(get_session),
    current_user=Depends(get_current_user),
):
    todo = Todo(
        title=todo_payload.title, 
        description=todo_payload.description, 
        owner_id=current_user.id
    )
    
    # Handle creating nested tasks at the same time
    if todo_payload.tasks:
        from ..models.task_items import TaskItem
        for task_data in todo_payload.tasks:
            new_task = TaskItem(
                title=task_data.title,
                parent_task_id=task_data.parent_task_id
            )
            todo.tasks.append(new_task)

    session.add(todo)
    session.commit()
    session.refresh(todo)
    return todo


@router.get("/", response_model=List[todo_schema.TodoRead], status_code=status.HTTP_200_OK)
def list_todos(session: Session = Depends(get_session), current_user=Depends(get_current_user)):
    todos = select(Todo).where(Todo.owner_id == current_user.id)
    results = session.scalars(todos).all()
    return results


@router.get("/{todo_id}", response_model=todo_schema.TodoRead)
def get_todo(todo_id: int, session: Session = Depends(get_session), current_user=Depends(get_current_user)):
    todo = session.get(Todo, todo_id)
    if not todo or todo.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo


@router.patch("/{todo_id}", response_model=todo_schema.TodoRead)
def update_todo(todo_id: int, todo_in: todo_schema.TodoUpdate, session: Session = Depends(get_session), current_user=Depends(get_current_user)):
    todo = session.get(Todo, todo_id)
    if not todo or todo.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Todo not found")
    todo_data = todo_in.dict(exclude_unset=True)
    for key, value in todo_data.items():
        setattr(todo, key, value)
    from datetime import datetime
    todo.updated_at = datetime.utcnow()
    session.add(todo)
    session.commit()
    session.refresh(todo)
    return todo


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, session: Session = Depends(get_session), current_user=Depends(get_current_user)):
    todo = session.get(Todo, todo_id)
    if not todo or todo.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Todo not found")
    session.delete(todo)
    session.commit()
    return None
