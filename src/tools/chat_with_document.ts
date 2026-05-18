import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z.object({
  documentIds: z
    .array(z.string())
    .min(1)
    .describe("One or more document IDs to ground the answer in. All must be READY."),
  message: z.string().min(1).describe("The user's question. Answers are grounded in retrieved chunks with page citations."),
  sessionId: z
    .string()
    .optional()
    .describe("Optional existing chat session ID to continue a multi-turn conversation."),
});

export const chatWithDocument = defineTool({
  name: "chat_with_document",
  description:
    "Ask a grounded question about one or more documents. Returns an answer with citations into the document. PII in source documents has already been redacted server-side, so answers cannot leak redacted data.",
  inputSchema: Input,
  handler: async (input, { client }) => client.post("/v1/chat", input),
});
