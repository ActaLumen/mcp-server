import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z.object({
  jobId: z.string().describe("Job ID returned by start_verification."),
});

export const getVerification = defineTool({
  name: "get_verification",
  description:
    "Fetch verification job status and (when complete) the full report with per-criterion findings, citations, and pass/fail summary. Poll roughly every 5–10s after start_verification.",
  inputSchema: Input,
  handler: async ({ jobId }, { client }) => client.get(`/v1/reports/${encodeURIComponent(jobId)}`),
});
