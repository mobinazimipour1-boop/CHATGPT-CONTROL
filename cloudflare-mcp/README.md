# JARVIS authenticated MCP Worker

This is a separate Cloudflare Worker project. It does not replace the already-running status Worker at `chatgpt-control.jarvis11.workers.dev`.

## What it exposes

The MCP endpoint is:

`https://jarvis-mcp.jarvis11.workers.dev/mcp`

It uses Cloudflare's OAuth Provider with GitHub sign-in. Only the GitHub account `mobinazimipour1-boop` is allowed. The consent screen asks the MCP client for approval.

The only MCP tools in this initial version are read-only:
- `jarvis_status`: reports service status and confirms that PC control, command execution, file access, and screen capture are disabled.
- `jarvis_authenticated_account`: reports the authorized GitHub username.

No Windows commands, screenshots, files, mouse, or keyboard are exposed.

## Cloudflare setup required before deployment

1. In Cloudflare, open **Storage & databases → Workers KV** and create a namespace named `JARVIS_OAUTH`.
2. Copy the namespace ID. It is an identifier, not a secret. Add this binding to `wrangler.jsonc` and send the ID to the project maintainer so the config can be completed:

```json
"kv_namespaces": [
  { "binding": "OAUTH_KV", "id": "PASTE_NAMESPACE_ID_HERE" }
]
```

3. Create a GitHub OAuth App with:
   - Homepage URL: `https://jarvis-mcp.jarvis11.workers.dev`
   - Authorization callback URL: `https://jarvis-mcp.jarvis11.workers.dev/callback`
   - The app requests only the `read:user` scope.
4. Connect this repository to a **new** Cloudflare Worker project. Set the project root/path to `cloudflare-mcp`, keep the build command empty, and use `npx wrangler deploy` as the deploy command. Name the Worker `jarvis-mcp`.
5. In that Worker’s **Settings → Variables and Secrets**, add the following as **Secrets**, never as plain variables:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - `COOKIE_ENCRYPTION_KEY` (use a unique random value; never share it in chat or commit it)
6. Deploy again after the KV binding and secrets are configured.

Do not paste any OAuth secret, cookie key, token, or password into chat or GitHub source files. A parent/guardian should assist with account security settings.

## Plan limitation

A custom MCP endpoint can be tested with an OAuth-capable MCP client such as Cloudflare's MCP Playground or MCP Inspector. OpenAI's current help documentation says custom MCP connections in ChatGPT are available to Business and Enterprise/Edu workspaces; they are not listed as available on the Free plan.
