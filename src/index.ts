#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { zodToJsonSchema } from "zod-to-json-schema";
import { loadConfig } from "./config.js";
import { ActalumenClient, ApiError } from "./client.js";
import { tools } from "./tools/index.js";
import type { ToolContext } from "./tools/types.js";


async function runHealthCheck(): Promise<number> {
  try {
    const cfg = loadConfig();
    const client = new ActalumenClient(cfg);
    const me = await client.get<{ orgId?: string; orgName?: string }>("/v1/me");
    process.stdout.write(
      `ok — ${cfg.baseUrl} — org ${me.orgName ?? me.orgId ?? "(unknown)"} — upload dir ${cfg.uploadDir}\n`,
    );
    return 0;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`health check failed: ${msg}\n`);
    return 1;
  }
}

async function main(): Promise<void> {
  if (process.argv.includes("--health")) {
    process.exit(await runHealthCheck());
  }

  const config = loadConfig();
  const client = new ActalumenClient(config);
  const ctx: ToolContext = { client, config };

  const server = new Server(
    { name: "actalumen", version: "0.1.0" },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: tools.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: zodToJsonSchema(t.inputSchema) as Record<string, unknown>,
    })),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const tool = tools.find((t) => t.name === req.params.name);
    if (!tool) {
      return {
        isError: true,
        content: [{ type: "text", text: `Unknown tool: ${req.params.name}` }],
      };
    }

    const parsed = tool.inputSchema.safeParse(req.params.arguments ?? {});
    if (!parsed.success) {
      return {
        isError: true,
        content: [{ type: "text", text: `Invalid arguments: ${parsed.error.message}` }],
      };
    }

    try {
      const result = await tool.handler(parsed.data, ctx);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (err) {
      const text =
        err instanceof ApiError
          ? `ActaLumen API error (${err.status}): ${JSON.stringify(err.body)}`
          : err instanceof Error
            ? err.message
            : String(err);
      return { isError: true, content: [{ type: "text", text }] };
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(
    `ActaLumen MCP ready — ${config.baseUrl} — upload dir ${config.uploadDir}\n`,
  );
}

main().catch((err) => {
  process.stderr.write(`fatal: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
