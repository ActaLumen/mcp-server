import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { defineTool } from "./types.js";

const Input = z.object({
  path: z
    .string()
    .describe(
      "Absolute or ~/-relative path to a PDF. Must be inside ACTALUMEN_UPLOAD_DIR (default ~/actalumen-inbox) — the user controls which files agents can upload.",
    ),
  id: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{1,128}$/)
    .optional()
    .describe("Optional custom document ID (letters, digits, -, _, max 128). Useful for idempotent re-runs."),
});

function expandHome(p: string): string {
  if (p.startsWith("~/")) return path.join(process.env.HOME ?? "", p.slice(2));
  return p;
}

export const uploadDocument = defineTool({
  name: "upload_document",
  description:
    "Upload a PDF to ActaLumen for compliance verification. The server applies organization-configured PII redaction before storage — the agent will only ever see redacted content in subsequent calls. Returns a document ID; the document is PROCESSING until embeddings finish (poll get_document for status=READY).",
  inputSchema: Input,
  handler: async (input, { client, config }) => {
    const resolved = path.resolve(expandHome(input.path));

    const allowed = config.uploadDir;
    const rel = path.relative(allowed, resolved);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      throw new Error(
        `Upload denied: ${resolved} is outside the allowed upload directory (${allowed}). ` +
          `Move the file there, or set ACTALUMEN_UPLOAD_DIR to a directory containing it.`,
      );
    }

    const stat = await fs.stat(resolved);
    if (!stat.isFile()) throw new Error(`Not a file: ${resolved}`);
    if (!resolved.toLowerCase().endsWith(".pdf")) {
      throw new Error("Only PDF files are supported.");
    }

    const bytes = await fs.readFile(resolved);
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: "application/pdf" }), path.basename(resolved));
    if (input.id) form.append("id", input.id);

    return client.postMultipart("/v1/documents", form);
  },
});
