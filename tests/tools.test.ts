import { describe, it, expect, vi, beforeEach } from "vitest";
import path from "node:path";
import fs from "node:fs/promises";
import os from "node:os";
import { tools } from "../src/tools/index.js";
import type { ToolContext } from "../src/tools/types.js";

function mockCtx(overrides: { uploadDir?: string } = {}): ToolContext {
  return {
    config: {
      apiKey: "ak_test_123",
      baseUrl: "https://api.test",
      uploadDir: overrides.uploadDir ?? "/tmp/actalumen-inbox",
    },
    client: {
      get: vi.fn(async () => ({ ok: true })),
      post: vi.fn(async () => ({ ok: true })),
      postMultipart: vi.fn(async () => ({ id: "doc_1", status: "PROCESSING" })),
    } as unknown as ToolContext["client"],
  };
}

describe("tool registry", () => {
  it("exports the expected 8 tools with unique names", () => {
    const names = tools.map((t) => t.name);
    expect(names).toEqual([
      "upload_document",
      "get_document",
      "list_documents",
      "list_templates",
      "start_verification",
      "get_verification",
      "chat_with_document",
      "get_usage",
    ]);
    expect(new Set(names).size).toBe(names.length);
  });

  it("every tool has a non-empty description", () => {
    for (const t of tools) {
      expect(t.description.length).toBeGreaterThan(20);
    }
  });
});

describe("upload_document path allowlist", () => {
  const uploadDir = path.join(os.tmpdir(), `mcp-test-${Date.now()}`);
  const insidePath = path.join(uploadDir, "sample.pdf");
  const outsidePath = path.join(os.tmpdir(), `outside-${Date.now()}.pdf`);

  beforeEach(async () => {
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(insidePath, "%PDF-1.4 fake");
    await fs.writeFile(outsidePath, "%PDF-1.4 fake");
  });

  const upload = tools.find((t) => t.name === "upload_document")!;

  it("rejects files outside the upload dir", async () => {
    const ctx = mockCtx({ uploadDir });
    await expect(upload.handler({ path: outsidePath }, ctx)).rejects.toThrow(
      /outside the allowed upload directory/,
    );
  });

  it("rejects non-PDF extensions even when inside the dir", async () => {
    const txt = path.join(uploadDir, "not-a-pdf.txt");
    await fs.writeFile(txt, "hello");
    const ctx = mockCtx({ uploadDir });
    await expect(upload.handler({ path: txt }, ctx)).rejects.toThrow(/Only PDF/);
  });

  it("accepts a PDF inside the upload dir and calls postMultipart", async () => {
    const ctx = mockCtx({ uploadDir });
    const result = await upload.handler({ path: insidePath }, ctx);
    expect(ctx.client.postMultipart).toHaveBeenCalledOnce();
    expect(result).toEqual({ id: "doc_1", status: "PROCESSING" });
  });
});

describe("start_verification input validation", () => {
  const tool = tools.find((t) => t.name === "start_verification")!;

  it("rejects when neither templateId nor criteria provided", () => {
    const parsed = tool.inputSchema.safeParse({ documentId: "doc_1" });
    expect(parsed.success).toBe(false);
  });

  it("accepts templateId alone", () => {
    const parsed = tool.inputSchema.safeParse({ documentId: "doc_1", templateId: 7 });
    expect(parsed.success).toBe(true);
  });

  it("accepts criteria alone", () => {
    const parsed = tool.inputSchema.safeParse({
      documentId: "doc_1",
      criteria: [{ id: "c1", text: "Must mention SOC2" }],
    });
    expect(parsed.success).toBe(true);
  });
});
