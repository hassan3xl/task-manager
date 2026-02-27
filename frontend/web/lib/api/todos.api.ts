import { apiService } from "../services/apiService";

export async function fetchTodosApi() {
  return await apiService.get("/todos/");
}

export async function getTodoApi(todoId: string | number) {
  return await apiService.get(`/todos/${todoId}`);
}

export async function createTodoApi(data: {
  title: string;
  description: string;
}) {
  return await apiService.post("/todos/", { ...data, tasks: [] });
}

export async function deleteTodoApi(todoId: number) {
  return await apiService.delete(`/todos/${todoId}`);
}

export async function toggleTaskApi(params: {
  taskId: number;
  completed: boolean;
}) {
  return await apiService.put(`/tasks/${params.taskId}`, {
    completed: params.completed,
  });
}

export async function addSubtaskApi(params: {
  todoId: number;
  parentId: number | null;
  title: string;
}) {
  return await apiService.post(`/todos/${params.todoId}/tasks`, {
    title: params.title,
    parent_task_id: params.parentId,
  });
}

export async function deleteTaskApi(taskId: number) {
  return await apiService.delete(`/tasks/${taskId}`);
}
