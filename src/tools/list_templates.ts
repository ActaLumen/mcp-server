import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z.object({}).describe("No arguments.");

export const listTemplates = defineTool({
  name: "list_templates",
  description:
    "List compliance criteria templates available to the organization (e.g., 'SOC2 Vendor', 'GDPR DPA'). Call this before start_verification to find the right templateId. Each template encodes a checklist of criteria a document is verified against.",
  inputSchema: Input,
  handler: async (_input, { client }) => client.get("/v1/templates"),
});
