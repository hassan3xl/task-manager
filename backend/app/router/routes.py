from fastapi import APIRouter
from app.controllers import auth_controller, todo_controller, task_controller


router = APIRouter()

router.include_router(auth_controller.router, prefix="/auth", tags=["auth"])
router.include_router(todo_controller.router, prefix="/todos", tags=["todos"])
router.include_router(task_controller.router)

