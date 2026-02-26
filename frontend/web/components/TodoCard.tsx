"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TaskItemType } from "./TaskItemNode";
import Link from "next/link";
import { Trash } from "lucide-react";

export type TodoType = {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  tasks: TaskItemType[];
  created_at: string;
};

interface TodoCardProps {
  todo: TodoType;
  onDeleteTodo: (todoId: number) => void;
}

export function TodoCard({ todo, onDeleteTodo }: TodoCardProps) {
  const completedCount = todo.tasks?.filter((t) => t.completed).length || 0;
  const totalCount = todo.tasks?.length || 0;

  return (
    <Link href={`/todos/${todo.id}`}>
      <Card className="w-full h-fit flex flex-col transition-all duration-200 hover:shadow-lg border-zinc-200 cursor-pointer group hover:border-zinc-300 dark:hover:border-zinc-700">
        <CardHeader className="pb-3 break-words relative">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <CardTitle className="text-xl group-hover:text-blue-500 transition-colors">
                {todo.title}
              </CardTitle>
              {todo.description && (
                <CardDescription className="mt-1 line-clamp-2">
                  {todo.description}
                </CardDescription>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 h-8 w-8 shrink-0 z-10"
              onClick={(e) => {
                e.preventDefault();
                onDeleteTodo(todo.id);
              }}
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardFooter className="pt-2 pb-4 text-sm text-zinc-500 dark:text-zinc-400">
          {totalCount === 0 ? (
            <span>No tasks</span>
          ) : (
            <span>
              {completedCount} / {totalCount} tasks completed
            </span>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
