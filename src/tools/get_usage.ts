import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z.object({}).describe("No arguments.");

export const getUsage = defineTool({
  name: "get_usage",
  description:
    "Check the organization's current plan, quota, and remaining allowance for documents, verifications, chat messages, and generated media. Call before kicking off expensive batch operations.",
  inputSchema: Input,
  handler: async (_input, { client }) => client.get("/v1/usage"),
});
