import { apiService } from "../services/apiService";

export async function fetchDocumentsApi() {
  return await apiService.get("/documents/");
}

export async function getDocumentApi(docId: string | number) {
  return await apiService.get(`/documents/${docId}`);
}

export async function createDocumentApi(data: {
  title: string;
  content?: string;
}) {
  return await apiService.post("/documents/", data);
}

export async function updateDocumentApi(params: {
  docId: string | number;
  title?: string;
  content?: string;
}) {
  const { docId, ...data } = params;
  return await apiService.put(`/documents/${docId}`, data);
}

export async function deleteDocumentApi(docId: string | number) {
  return await apiService.delete(`/documents/${docId}`);
}
