from fastapi import APIRouter
from app.controllers import (
    auth_controller, 
    todo_controller, 
    task_controller, 
    note_controller,
    document_controller
)


router = APIRouter()

router.include_router(auth_controller.router, prefix="/auth", tags=["auth"])
router.include_router(todo_controller.router, prefix="/todos", tags=["todos"])
router.include_router(task_controller.router, prefix="/todos/tasks", tags=["tasks"])
router.include_router(note_controller.router, prefix="/notes", tags=["notes"])
router.include_router(document_controller.router, prefix="/documents", tags=["documents"])


