"use server";

import { getAccessToken, resetAuthCookies } from "./auth.actions";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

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
 * Fetch all docs
 */
export async function fetchDocumentsAction() {
  return await fetchWithAuth("/documents/");
}

/**
 * Fetch a single doc
 */
export async function getDocumentAction(docId: string | number) {
  return await fetchWithAuth(`/documents/${docId}`);
}

/**
 * Create a doc
 */
export async function createDocumentAction(data: {
  title: string;
  content?: string;
}) {
  return await fetchWithAuth("/documents/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Update a doc
 */
export async function updateDocumentAction(params: {
  docId: string | number;
  title?: string;
  content?: string;
}) {
  const { docId, ...data } = params;
  return await fetchWithAuth(`/documents/${docId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Delete a doc
 */
export async function deleteDocumentAction(docId: string | number) {
  return await fetchWithAuth(`/documents/${docId}`, {
    method: "DELETE",
  });
}
