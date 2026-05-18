# Registry submission checklist

Materials needed to publish `@actalumen/mcp-server` and list it in MCP registries. Order: npm publish first, then each registry.

## 1. npm publish

```bash
cd mcp-server
npm login                     # one-time, with the @actalumen org owner account
npm run build
npm publish --access public
```

Reserve the org if not already done: https://www.npmjs.com/org/create → `actalumen`.

## 2. Smithery (https://smithery.ai)

- The `smithery.yaml` in this directory is the manifest Smithery scans.
- Sign in with GitHub at smithery.ai.
- Click "Add Server" → point at this repo and the `mcp-server/` subdirectory.
- Smithery auto-builds a one-click install button for Claude Desktop, Cursor, Windsurf.
- Logo: 512×512 PNG with transparent background.

## 3. modelcontextprotocol/servers (https://github.com/modelcontextprotocol/servers)

Open a PR adding this entry to the "Third-party servers" section of the README, alphabetized:

```markdown
- **[ActaLumen](https://github.com/<your-org>/<this-repo>/tree/main/mcp-server)** — Verify documents for compliance (SOC2, GDPR, custom templates) with server-side PII redaction. Powered by [actalumen.com](https://actalumen.com).
```

PR template: brief description + link to npm package + link to README.

## 4. Cursor directory (https://cursor.directory/mcp)

- Submit via the form at cursor.directory/mcp.
- Required: name, description (≤140 chars), tag(s), install JSON snippet (use the one from `README.md`).
- Suggested tags: `documents`, `compliance`, `verification`.

## 5. After listing — update internal docs

- Bump `mcp-server/README.md` with badges (npm version, Smithery score).
- Announce in your changelog and any customer Slack/Discord.
- Add a "Now on Claude Desktop" banner to the marketing site, linked to `/docs/api.html#use-with-ai-agents-mcp`.

## Suggested launch copy (LinkedIn / blog)

> Verify contracts from Claude Desktop in 30 seconds. ActaLumen now ships an MCP server: drag a PDF into Claude, ask "does this meet our SOC2 vendor requirements?" and get a verified compliance summary with citations — PII redacted server-side, never exposed to the agent.
>
> npm: @actalumen/mcp-server · docs: actalumen.com/docs/api
