import { Hocuspocus } from "@hocuspocus/server";
import * as Y from "yjs";
import express from "express";
import expressWebsockets from "express-ws";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const API_URL = process.env.BACKEND_API_URL || "http://127.0.0.1:8000/api";
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 1234;

// Initialize express app
const { app } = expressWebsockets(express());

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const server = new Hocuspocus({
  // Authenticate the connection using the token passed in the URL or headers
  onAuthenticate: async (data: any) => {
    // We expect the client to connect with a token parameter: ws://...?token=...
    const token = data.requestParameters.get("token");

    if (!token) {
      throw new Error("Unauthorized: No token provided");
    }

    // You could theoretically validate the token against FastAPI here if you want:
    // const res = await fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
    // if (!res.ok) throw new Error("Unauthorized");

    // Pass the token to the subsequent hooks
    return { token };
  },

  // Custom extension to fetch and store documents in the FastAPI backend
  onLoadDocument: async (data: any) => {
    const docId = data.documentName;
    const { token } = data.context;

    console.log(`[Hocuspocus] Loading document ${docId} from backend...`);

    try {
      const response = await fetch(`${API_URL}/documents/${docId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          console.log(`[Hocuspocus] Document ${docId} not found.`);
          // If the backend doesn't have it, we might want to reject the connection
          // to avoid creating orphan documents, or allow it if clients can create docs.
          // Since our app creates docs first via REST, we assume it should exist.
          throw new Error("Document not found in backend");
        }
        throw new Error(`Failed to load document: ${response.statusText}`);
      }

      const backendDoc = (await response.json()) as any;
      const content = backendDoc.content || "";

      const ytext = data.document.getText("default");

      if (ytext.length === 0 && content) {
        ytext.insert(0, content);
      }

      console.log(`[Hocuspocus] Loaded document ${docId} successfully.`);
    } catch (error) {
      console.error(`[Hocuspocus] Error loading document ${docId}:`, error);
      throw error; // This aborts the connection if loading fails
    }
  },

  onStoreDocument: async (data: any) => {
    const docId = data.documentName;
    const { token } = data.context;

    console.log(`[Hocuspocus] Storing document ${docId} to backend...`);

    const ytext = data.document.getText("default");
    const content = ytext.toString();

    try {
      const response = await fetch(`${API_URL}/documents/${docId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: content,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to save document: ${response.statusText}`);
      }
      console.log(`[Hocuspocus] Saved document ${docId} successfully.`);
    } catch (error) {
      console.error(`[Hocuspocus] Error saving document ${docId}:`, error);
    }
  },
});

// Configure express routes for Websockets
app.ws("/collaboration", (websocket: any, request: any) => {
  server.handleConnection(websocket, request);
});

// Start the express server
app.listen(PORT, () => {
  console.log(
    `Hocuspocus server listening on ws://127.0.0.1:${PORT}/collaboration`,
  );
});
