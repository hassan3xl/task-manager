"use server";

import { getAccessToken, resetAuthCookies } from "./auth.actions";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// Reusable fetcher checking tokens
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

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401) {
      await resetAuthCookies();
      throw new Error("Unauthorized");
    }
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || err.message || "An error occurred");
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
}

/**
 * Fetch all notes
 */
export async function fetchNotesAction() {
  return await fetchWithAuth("/notes/");
}

/**
 * Fetch a single note
 */
export async function getNoteAction(noteId: string | number) {
  return await fetchWithAuth(`/notes/${noteId}`);
}

/**
 * Create a note
 */
export async function createNoteAction(data: {
  title: string;
  content?: string;
}) {
  return await fetchWithAuth("/notes/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Update a note
 */
export async function updateNoteAction(params: {
  noteId: string | number;
  title?: string;
  content?: string;
}) {
  const { noteId, ...data } = params;
  return await fetchWithAuth(`/notes/${noteId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Delete a note
 */
export async function deleteNoteAction(noteId: string | number) {
  return await fetchWithAuth(`/notes/${noteId}`, {
    method: "DELETE",
  });
}
