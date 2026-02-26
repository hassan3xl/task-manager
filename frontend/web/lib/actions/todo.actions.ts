"use server";

import { getAccessToken, handleLogin } from "./auth.actions";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Helper to fetch directly from the fast API backend
 * authenticating securely with the HTTP-only cookie
 */
async function fetchWithAuth(path: string, options: RequestInit = {}) {
  const token = await getAccessToken();

  if (!token) {
    throw new Error("Unauthorized");
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Unauthorized");
    }
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || err.message || "An error occurred");
  }

  // Handle 204 No Content
  if (res.status === 204) {
    return null;
  }

  return res.json();
}

export async function fetchTodosAction() {
  return await fetchWithAuth("/todos/");
}

export async function getTodoAction(todoId: string) {
  return await fetchWithAuth(`/todos/${todoId}`);
}

export async function createTodoAction({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return await fetchWithAuth("/todos/", {
    method: "POST",
    body: JSON.stringify({ title, description, tasks: [] }),
  });
}

export async function deleteTodoAction(todoId: number) {
  return await fetchWithAuth(`/todos/${todoId}`, {
    method: "DELETE",
  });
}

export async function toggleTaskAction({
  taskId,
  completed,
}: {
  taskId: number;
  completed: boolean;
}) {
  return await fetchWithAuth(`/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify({ completed }),
  });
}

export async function addSubtaskAction({
  todoId,
  parentId,
  title,
}: {
  todoId: number;
  parentId: number | null;
  title: string;
}) {
  return await fetchWithAuth(`/todos/${todoId}/tasks`, {
    method: "POST",
    body: JSON.stringify({ title, parent_task_id: parentId }),
  });
}

export async function deleteTaskAction(taskId: number) {
  return await fetchWithAuth(`/tasks/${taskId}`, {
    method: "DELETE",
  });
}
