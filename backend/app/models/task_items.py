from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base


class TaskItem(Base):
    __tablename__ = "task_items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False) 
    completed = Column(Boolean, default=False, nullable=False)

    # Link to the main Todo it belongs to
    todo_id = Column(Integer, ForeignKey("todos.id", ondelete="CASCADE"), index=True, nullable=False)
    # Relationship back to the owner Todo
    todo = relationship("Todo", back_populates="tasks")

    # Self-referential foreign key allowing infinite specific subtask-to-parent-task nesting
    parent_task_id = Column(Integer, ForeignKey("task_items.id", ondelete="CASCADE"), index=True, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, nullable=True)

    

    # Relationships for self-referential Adjacency List pattern
    # subtasks = relationship(
    #     "TaskItem",
    #     backref="parent_task",
    #     remote_side=[parent_task_id],
    #     cascade="all, delete-orphan",
    # )
