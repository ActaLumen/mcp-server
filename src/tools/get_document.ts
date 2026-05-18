import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z.object({
  documentId: z.string().describe("Document ID returned by upload_document."),
});

export const getDocument = defineTool({
  name: "get_document",
  description:
    "Get a document's status and metadata. Use this to poll after upload — call start_verification or chat_with_document only when status is READY. Status values: PROCESSING (embeddings running), READY (queryable), FAILED.",
  inputSchema: Input,
  handler: async ({ documentId }, { client }) => client.get(`/v1/documents/${encodeURIComponent(documentId)}`),
});
