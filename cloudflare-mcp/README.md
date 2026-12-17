# JARVIS Control — Cloudflare MCP

This repository keeps the existing free status Worker and the authenticated MCP system separate.

## Cloudflare Workers

- Existing status Worker: `chatgpt-control.jarvis11.workers.dev` (do not replace this one).
- Authorization Worker: project root `cloudflare-auth`, Worker name `jarvis-auth`.
- MCP resource Worker: project root `cloudflare-mcp`, Worker name `jarvis-mcp`.

The authorization Worker uses Cloudflare Workers OAuth Provider and the KV namespace binding already configured in `cloudflare-auth/wrangler.jsonc`. The MCP Worker validates tokens through a Cloudflare Service Binding to `jarvis-auth`.

## What the MCP tools do

The first version is intentionally read-only:
- `jarvis_status` — report service status.
- `jarvis_authenticated_account` — report the GitHub login used for authentication.

It does not expose computer control, command execution, local-file access, screenshots, mouse or keyboard control.

## Configure a GitHub OAuth App

An adult account owner should help create the OAuth App in GitHub.

- Homepage URL: `https://jarvis-auth.jarvis11.workers.dev`
- Authorization callback URL: `https://jarvis-auth.jarvis11.workers.dev/callback`
- Requested GitHub scope: `read:user`

The authorization code only accepts the GitHub login `mobinazimipour1-boop`.

In Cloudflare, open the `jarvis-auth` Worker → Settings → Variables and Secrets:
- Add `GITHUB_CLIENT_ID` as a variable.
- Add `GITHUB_CLIENT_SECRET` as a Secret.

Never place the client secret in source code, GitHub commits, or chat. Do not send it to anyone. Have a parent or guardian help with account and secret settings.

## Deploy in this order

### 1. Authorization Worker

Connect this same GitHub repository to a **new** Cloudflare Worker project:
- Worker name: `jarvis-auth`
- Branch: `main`
- Root directory / Path: `cloudflare-auth`
- Build command: leave empty
- Deploy command: `npm run deploy`
- Preview builds: disabled for the first setup

Deploy it, then add the two GitHub OAuth settings above.

### 2. MCP resource Worker

Create a second Cloudflare Worker project from the same repository:
- Worker name: `jarvis-mcp`
- Branch: `main`
- Root directory / Path: `cloudflare-mcp`
- Build command: leave empty
- Deploy command: `npm run deploy`
- Preview builds: disabled for the first setup

The `wrangler.jsonc` already defines the service binding to `jarvis-auth`. Deploy the authorization Worker first so this binding can resolve.

The URLs are:
- Authorization issuer: `https://jarvis-auth.jarvis11.workers.dev`
- MCP endpoint: `https://jarvis-mcp.jarvis11.workers.dev/mcp`

Cloudflare Workers Builds supports an empty build command when there is no separate compilation step, and uses the project's Wrangler version for deployment. See the [Workers Builds configuration docs](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).

## ChatGPT plan note

An MCP server can be tested using a compatible MCP client. OpenAI's current help documentation lists custom MCP connections for ChatGPT Business and Enterprise/Edu workspaces; they are not listed for the Free plan. See [OpenAI's custom MCP connection guide](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).
