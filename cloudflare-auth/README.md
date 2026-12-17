# JARVIS Authorization Worker

This Worker is the OAuth authorization server for JARVIS MCP.

- Worker name: `jarvis-auth`
- URL: `https://jarvis-auth.jarvis11.workers.dev`
- Issuer: same URL
- GitHub callback: `https://jarvis-auth.jarvis11.workers.dev/callback`
- Protected MCP resource: `https://jarvis-mcp.jarvis11.workers.dev/mcp`

## Cloudflare configuration

The Workers Builds root directory for this project must be `cloudflare-auth` (relative to the repository root). The deploy command can remain `npx wrangler deploy`.

The Wrangler configuration declares:
- KV binding `OAUTH_KV`
- Secrets Store binding `GITHUB_CLIENT_ID`
- Secrets Store binding `GITHUB_CLIENT_SECRET`

The two GitHub OAuth values must exist in the referenced Cloudflare Secrets Store under those exact names. Never put their values in this repository or in chat.

## OAuth behavior

The authorization server uses consent and upstream OAuth state/PKCE helpers from Cloudflare Workers OAuth Provider. It only accepts the GitHub login configured in the source and grants the read-only `mcp:read` scope. It does not retain the GitHub access token after checking the account.

This is an authorization component for the read-only JARVIS MCP service. It does not provide computer control, file access, screen capture, or command execution.
