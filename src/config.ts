import path from "node:path";
import os from "node:os";

export interface Config {
  apiKey: string;
  baseUrl: string;
  uploadDir: string;
}

export function loadConfig(): Config {
  const apiKey = process.env.ACTALUMEN_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ACTALUMEN_API_KEY is not set. Create a key at https://app.actalumen.com/settings/api-keys",
    );
  }

  const baseUrl = (process.env.ACTALUMEN_BASE_URL ?? "https://api.actalumen.com").replace(/\/+$/, "");

  const uploadDir = path.resolve(
    process.env.ACTALUMEN_UPLOAD_DIR ?? path.join(os.homedir(), "actalumen-inbox"),
  );

  return { apiKey, baseUrl, uploadDir };
}
