import type { Config } from "./config.js";

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ActalumenClient {
  constructor(private readonly cfg: Config) {}

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    return {
      "X-API-Key": this.cfg.apiKey,
      "User-Agent": "actalumen-mcp/0.1.0",
      ...extra,
    };
  }

  private async parse(res: Response): Promise<unknown> {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  private async request(
    method: string,
    path: string,
    init: { body?: BodyInit; headers?: Record<string, string>; query?: Record<string, string | number | undefined> } = {},
  ): Promise<unknown> {
    const url = new URL(this.cfg.baseUrl + path);
    if (init.query) {
      for (const [k, v] of Object.entries(init.query)) {
        if (v !== undefined) url.searchParams.set(k, String(v));
      }
    }

    const res = await fetch(url, {
      method,
      headers: this.headers(init.headers),
      body: init.body,
    });

    const body = await this.parse(res);
    if (!res.ok) {
      const detail = typeof body === "object" && body && "error" in body ? String((body as { error: unknown }).error) : res.statusText;
      throw new ApiError(res.status, body, `${method} ${path} → ${res.status}: ${detail}`);
    }
    return body;
  }

  get<T>(path: string, query?: Record<string, string | number | undefined>): Promise<T> {
    return this.request("GET", path, { query }) as Promise<T>;
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request("POST", path, {
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    }) as Promise<T>;
  }

  postMultipart<T>(path: string, form: FormData): Promise<T> {
    return this.request("POST", path, { body: form as unknown as BodyInit }) as Promise<T>;
  }
}
