import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z.object({
  limit: z.number().int().min(1).max(100).optional().describe("Max documents to return (default 25)."),
  offset: z.number().int().min(0).optional(),
});

export const listDocuments = defineTool({
  name: "list_documents",
  description:
    "List documents in the organization. Use this to find an existing document ID by name instead of re-uploading.",
  inputSchema: Input,
  handler: async (input, { client }) => client.get("/v1/documents", input),
});
