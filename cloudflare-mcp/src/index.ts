import { env } from "cloudflare:workers";
import OAuthProvider from "@cloudflare/workers-oauth-provider";
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler, getMcpAuthContext } from "agents/mcp/server";
import { z } from "zod";
import { GitHubHandler } from "./github-handler";

type UserProps = { login: string; name: string };

function createServer() {
  const server = new McpServer({ name: "JARVIS Control", version: "0.2.0" });
  const user = getMcpAuthContext()?.props as UserProps | undefined;

  server.registerTool(
    "jarvis_status",
    {
      description: "Read-only status check for the JARVIS Cloudflare service. Does not access or control a computer.",
      inputSchema: z.object({})
    },
    async () => ({
      content: [{
        type: "text",
        text: JSON.stringify({
          service: "JARVIS Control",
          status: "online",
          authenticated: true,
          capabilities: {
            statusRead: true,
            computerControl: false,
            commandExecution: false,
            fileAccess: false,
            screenCapture: false
          }
        })
      }]
    })
  );

  if (user) {
    server.registerTool(
      "jarvis_authenticated_account",
      {
        description: "Show the GitHub account authorized for this JARVIS MCP connection.",
        inputSchema: z.object({})
      },
      async () => ({
        content: [{ type: "text", text: `Authorized GitHub account: ${user.login}` }]
      })
    );
  }

  return server;
}

const mcpHandler = createMcpHandler(createServer);
const apiHandler = {
  fetch(request: Request, bindings: Env, ctx: ExecutionContext) {
    return mcpHandler(request, bindings, ctx);
  }
} satisfies ExportedHandler<Env>;

export default new OAuthProvider<Env>({
  apiHandler,
  apiRoute: "/mcp",
  authorizeEndpoint: "/authorize",
  clientRegistrationEndpoint: "/register",
  defaultHandler: GitHubHandler as any,
  tokenEndpoint: "/token",
  resourceMetadata: { resource: env.MCP_RESOURCE }
});
