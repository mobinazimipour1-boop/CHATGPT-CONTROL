# JARVIS Authorization Worker

This Worker is the OAuth authorization server for JARVIS MCP.

- Worker name: `jarvis-auth`
- URL: `https://jarvis-auth.jarvis11.workers.dev`
- Issuer: same URL
- GitHub callback: `https://jarvis-auth.jarvis11.workers.dev/callback`
- Protected MCP resource: `https://jarvis-mcp.jarvis11.workers.dev/mcp`

The KV binding `OAUTH_KV` uses the namespace created for JARVIS. GitHub OAuth client ID and client secret are configured in the Cloudflare dashboard at Worker → Settings → Variables and Secrets. The client secret must be a Secret.

The authorization server uses consent and upstream OAuth state/PKCE helpers from Cloudflare Workers OAuth Provider. It only accepts the GitHub login configured in the source and grants the read-only `mcp:read` scope. It does not retain the GitHub access token after checking the account.
