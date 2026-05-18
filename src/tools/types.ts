import type { z } from "zod";
import type { ActalumenClient } from "../client.js";
import type { Config } from "../config.js";

export interface ToolContext {
  client: ActalumenClient;
  config: Config;
}

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: z.ZodType<unknown>;
  handler: (input: unknown, ctx: ToolContext) => Promise<unknown>;
}

export function defineTool<Input extends z.ZodTypeAny>(t: {
  name: string;
  description: string;
  inputSchema: Input;
  handler: (input: z.infer<Input>, ctx: ToolContext) => Promise<unknown>;
}): ToolDef {
  return t as unknown as ToolDef;
}
