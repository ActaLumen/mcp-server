import type { ToolDef } from "./types.js";
import { uploadDocument } from "./upload_document.js";
import { getDocument } from "./get_document.js";
import { listDocuments } from "./list_documents.js";
import { listTemplates } from "./list_templates.js";
import { startVerification } from "./start_verification.js";
import { getVerification } from "./get_verification.js";
import { chatWithDocument } from "./chat_with_document.js";
import { getUsage } from "./get_usage.js";

export const tools: ToolDef[] = [
  uploadDocument,
  getDocument,
  listDocuments,
  listTemplates,
  startVerification,
  getVerification,
  chatWithDocument,
  getUsage,
];
