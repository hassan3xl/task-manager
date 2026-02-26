"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { TodoCard, TodoType } from "@/components/TodoCard";
import { CreateTodoForm } from "@/components/CreateTodoForm";
import { Button } from "@/components/ui/button";
import { resetAuthCookies } from "@/lib/actions/auth.actions";
import {
  fetchTodosAction,
  createTodoAction,
  deleteTodoAction,
  toggleTaskAction,
  addSubtaskAction,
  deleteTaskAction,
} from "@/lib/actions/todo.actions";
import { useRouter } from "next/navigation";

export function TodoList() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    data: todos = [],
    isLoading,
    error,
  } = useQuery<TodoType[]>({
    queryKey: ["todos"],
    queryFn: async () => {
      try {
        return await fetchTodosAction();
      } catch (err: any) {
        if (err.message === "Unauthorized") {
          await resetAuthCookies();
          router.refresh();
          throw new Error("Session expired. Please log in again.");
        }
        throw err;
      }
    },
  });

  const handleLogout = async () => {
    await resetAuthCookies();
    router.refresh();
  };

  const createMutation = useMutation({
    mutationFn: (data: { title: string; description: string }) =>
      createTodoAction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      toast.success("Todo created");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTodoAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      toast.success("Todo deleted");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const toggleTaskMutation = useMutation({
    mutationFn: toggleTaskAction,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
    onError: (err: any) => toast.error(err.message),
  });

  const addSubtaskMutation = useMutation({
    mutationFn: addSubtaskAction,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
    onError: (err: any) => toast.error(err.message),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTaskAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      toast.success("Task deleted");
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-8 flex justify-center py-24">
        <p className="text-zinc-500 animate-pulse">Loading todos...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col items-center w-full">
      {error && (
        <div className="w-full p-4 flex items-center justify-center bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-200 rounded-md mb-6">
          Error loading todos. {error.message}
        </div>
      )}

      <div className="w-full mb-12">
        <CreateTodoForm
          onCreate={async (title, description) =>
            createMutation.mutateAsync({ title, description })
          }
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full items-start">
        {Array.isArray(todos) &&
          todos.map((todo) => (
            <TodoCard
              key={todo.id}
              todo={todo}
              onDeleteTodo={(id) => deleteMutation.mutate(id)}
            />
          ))}
        {Array.isArray(todos) && todos.length === 0 && !error && (
          <p className="col-span-full text-center text-zinc-500 py-12">
            No Todos yet! Create one above.
          </p>
        )}
      </div>
    </div>
  );
}
