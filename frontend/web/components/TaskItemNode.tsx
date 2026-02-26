"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash } from "lucide-react";

// Simple type matching the recursive schema
export type TaskItemType = {
  id: number;
  title: string;
  completed: boolean;
  todo_id: number;
  parent_task_id: number | null;
  subtasks: TaskItemType[];
};

interface TaskItemNodeProps {
  task: TaskItemType;
  onToggleComplete: (taskId: number, completed: boolean) => void;
  onAddSubtask: (parentId: number, title: string) => void;
  onDeleteTask: (taskId: number) => void;
}

export function TaskItemNode({
  task,
  onToggleComplete,
  onAddSubtask,
  onDeleteTask,
}: TaskItemNodeProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");

  const handleCreateSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    onAddSubtask(task.id, newSubtaskTitle);
    setNewSubtaskTitle("");
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col gap-2 mt-2">
      <div className="flex items-center gap-3 py-1 group">
        <Checkbox
          checked={task.completed}
          onCheckedChange={(checked) =>
            onToggleComplete(task.id, checked as boolean)
          }
        />
        <span
          className={`text-sm flex-1 ${task.completed ? "line-through text-muted-foreground" : ""}`}
        >
          {task.title}
        </span>

        {/* Actions inside group hover */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsAdding(!isAdding)}
            className="h-6 w-6"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDeleteTask(task.id)}
            className="h-6 w-6 text-red-500 hover:text-red-600"
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Input box for adding a task right below */}
      {isAdding && (
        <div className="flex items-center gap-2 pl-7 mt-1">
          <Input
            autoFocus
            size={1}
            className="h-7 text-xs"
            placeholder="New subtask..."
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateSubtask();
              if (e.key === "Escape") setIsAdding(false);
            }}
          />
          <Button
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={handleCreateSubtask}
          >
            Add
          </Button>
        </div>
      )}

      {/* Recursive Rendering of subtasks */}
      {task.subtasks?.length > 0 && (
        <div className="pl-6 border-l ml-2 flex flex-col gap-1">
          {task.subtasks.map((subtask) => (
            <TaskItemNode
              key={subtask.id}
              task={subtask}
              onToggleComplete={onToggleComplete}
              onAddSubtask={onAddSubtask}
              onDeleteTask={onDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
