import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z
  .object({
    documentId: z.string().describe("Document to verify. Must be READY (see get_document)."),
    templateId: z
      .number()
      .int()
      .optional()
      .describe("Template ID from list_templates. Either templateId or criteria is required."),
    criteria: z
      .array(z.object({ id: z.string(), text: z.string() }))
      .optional()
      .describe("Ad-hoc criteria list, used when no template fits. Either templateId or criteria is required."),
  })
  .refine((v) => v.templateId !== undefined || (v.criteria && v.criteria.length > 0), {
    message: "Provide either templateId or a non-empty criteria array.",
  });

export const startVerification = defineTool({
  name: "start_verification",
  description:
    "Run compliance verification on a document against a template (or ad-hoc criteria). Returns a jobId; the job runs async — poll get_verification until status is 'completed'. Requires the API key to have the 'verify' scope.",
  inputSchema: Input,
  handler: async (input, { client }) => client.post("/v1/reports", input),
});
