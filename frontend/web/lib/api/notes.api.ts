import { apiService } from "../services/apiService";

export async function fetchNotesApi() {
  return await apiService.get("/notes/");
}

export async function getNoteApi(noteId: string | number) {
  return await apiService.get(`/notes/${noteId}`);
}

export async function createNoteApi(data: { title: string; content?: string }) {
  return await apiService.post("/notes/", data);
}

export async function updateNoteApi(params: {
  noteId: string | number;
  title?: string;
  content?: string;
}) {
  const { noteId, ...data } = params;
  return await apiService.put(`/notes/${noteId}`, data);
}

export async function deleteNoteApi(noteId: string | number) {
  return await apiService.delete(`/notes/${noteId}`);
}
