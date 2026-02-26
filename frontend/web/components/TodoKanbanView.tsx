"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getTodoAction,
  toggleTaskAction,
  addSubtaskAction,
  deleteTaskAction,
} from "@/lib/actions/todo.actions";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { ArrowLeft, Plus, Trash } from "lucide-react";
import { useState } from "react";
import { TaskItemType } from "./TaskItemNode";

export function TodoKanbanView({ todoId }: { todoId: string }) {
  const queryClient = useQueryClient();
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const {
    data: todo,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["todo", todoId],
    queryFn: () => getTodoAction(todoId),
  });

  const toggleTaskMutation = useMutation({
    mutationFn: toggleTaskAction,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["todo", todoId] }),
    onError: (err: any) => toast.error(err.message),
  });

  const addSubtaskMutation = useMutation({
    mutationFn: addSubtaskAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todo", todoId] });
      setNewTaskTitle("");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTaskAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todo", todoId] });
      toast.success("Task deleted");
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-24">
        <p className="text-zinc-500 animate-pulse">Loading board...</p>
      </div>
    );
  }

  if (error || !todo) {
    return (
      <div className="w-full flex flex-col items-center py-24">
        <p className="text-red-500 mb-4">Error loading Todo</p>
        <Link href="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>
    );
  }

  // Filter tasks into columns
  const todoTasks = todo.tasks?.filter((t: TaskItemType) => !t.completed) || [];
  const doneTasks = todo.tasks?.filter((t: TaskItemType) => t.completed) || [];

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const sourceCol = result.source.droppableId;
    const destCol = result.destination.droppableId;
    const taskId = parseInt(result.draggableId);

    // If dragged to the same column, do nothing
    if (sourceCol === destCol) return;

    const isNowCompleted = destCol === "done";

    // Optimistically update React Query cache
    queryClient.setQueryData(["todo", todoId], (oldData: any) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        tasks: oldData.tasks.map((t: TaskItemType) =>
          t.id === taskId ? { ...t, completed: isNowCompleted } : t,
        ),
      };
    });

    // Fire mutation
    toggleTaskMutation.mutate({ taskId, completed: isNowCompleted });
  };

  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) return;
    addSubtaskMutation.mutate({
      todoId: parseInt(todoId),
      parentId: null,
      title: newTaskTitle,
    });
  };

  return (
    <div className="max-w-5xl mx-auto w-full flex-1 flex flex-col pb-12">
      {/* Header Section */}
      <div className="mb-8 flex flex-col gap-2">
        <Link
          href="/"
          className="inline-flex w-fit items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {todo.title}
        </h1>
        {todo.description && (
          <p className="text-lg text-zinc-500 dark:text-zinc-400">
            {todo.description}
          </p>
        )}
      </div>

      {/* Quick Add Bar */}
      <div className="mb-8 flex items-center gap-3 w-full max-w-sm">
        <Input
          placeholder="Add a new task..."
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleCreateTask();
          }}
          disabled={addSubtaskMutation.isPending}
          className="flex-1"
        />
        <Button
          onClick={handleCreateTask}
          disabled={!newTaskTitle.trim() || addSubtaskMutation.isPending}
          size="icon"
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex flex-col sm:flex-row gap-6 w-full items-start overflow-x-hidden pb-4 flex-1">
          {/* TO DO COLUMN */}
          <div className="flex-1 w-full sm:min-w-[300px] flex flex-col gap-3 bg-zinc-100/50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">
                To Do
              </h3>
              <span className="text-xs font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 px-2 py-1 rounded-full">
                {todoTasks.length}
              </span>
            </div>
            <Droppable droppableId="todo">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="flex flex-col gap-3 min-h-[150px]"
                >
                  {todoTasks.map((task: TaskItemType, index: number) => (
                    <Draggable
                      key={task.id.toString()}
                      draggableId={task.id.toString()}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`p-4 rounded-lg border bg-white dark:bg-zinc-950 flex items-start justify-between gap-3 group transition-shadow ${snapshot.isDragging ? "shadow-lg border-blue-500/50 dark:border-blue-500/50 z-50" : "shadow-sm border-zinc-200 dark:border-zinc-800"}`}
                        >
                          <span className="text-zinc-900 dark:text-zinc-100 text-sm font-medium pt-0.5 max-w-[85%] break-words">
                            {task.title}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 shrink-0"
                            onClick={() => deleteTaskMutation.mutate(task.id)}
                          >
                            <Trash className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>

          {/* DONE COLUMN */}
          <div className="flex-1 w-full sm:min-w-[300px] flex flex-col gap-3 bg-zinc-100/50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 opacity-80">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">
                Done
              </h3>
              <span className="text-xs font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 px-2 py-1 rounded-full">
                {doneTasks.length}
              </span>
            </div>
            <Droppable droppableId="done">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="flex flex-col gap-3 min-h-[150px]"
                >
                  {doneTasks.map((task: TaskItemType, index: number) => (
                    <Draggable
                      key={task.id.toString()}
                      draggableId={task.id.toString()}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`p-4 rounded-lg border bg-zinc-50 dark:bg-zinc-900 flex items-start justify-between gap-3 group transition-shadow ${snapshot.isDragging ? "shadow-lg border-green-500/50 dark:border-green-500/50 z-50" : "shadow-sm border-zinc-200 dark:border-zinc-800"}`}
                        >
                          <span className="text-zinc-500 dark:text-zinc-400 line-through text-sm pt-0.5 max-w-[85%] break-words">
                            {task.title}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 shrink-0"
                            onClick={() => deleteTaskMutation.mutate(task.id)}
                          >
                            <Trash className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        </div>
      </DragDropContext>
    </div>
  );
}
