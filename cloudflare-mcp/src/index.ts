import {
  OAuthResourceServer,
  insufficientScope,
  type AuthorizationServerBinding
} from "@cloudflare/workers-oauth-provider";
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler, getMcpAuthContext } from "agents/mcp/server";
import { z } from "zod";

interface AuthProps {
  login: string;
  name: string;
}

interface Env {
  AUTH_SERVER: AuthorizationServerBinding<AuthProps>;
}

const AUTH_SERVER_URL = "https://jarvis-auth.jarvis11.workers.dev";
const MCP_SERVER_URL = "https://jarvis-mcp.jarvis11.workers.dev/mcp";

function createServer() {
  const server = new McpServer({ name: "JARVIS Control", version: "0.3.0" });
  const user = getMcpAuthContext()?.props as AuthProps | undefined;

  server.registerTool(
    "jarvis_status",
    {
      description: "Read-only JARVIS service status. This tool cannot access or control a computer.",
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
            screenCapture: false,
            mouseAndKeyboard: false
          }
        })
      }]
    })
  );

  if (user) {
    server.registerTool(
      "jarvis_authenticated_account",
      {
        description: "Return the GitHub login that authenticated this JARVIS session.",
        inputSchema: z.object({})
      },
      async () => ({
        content: [{
          type: "text",
          text: `Authenticated GitHub account: ${user.login}`
        }]
      })
    );
  }

  return server;
}

const mcpHandler = createMcpHandler(createServer);

export default new OAuthResourceServer<Env, AuthProps>({
  resourceMetadata: {
    resource: MCP_SERVER_URL,
    authorization_servers: [AUTH_SERVER_URL],
    resource_name: "JARVIS Control"
  },
  requiredScopes: ["mcp:read"],
  validateToken: (env) => env.AUTH_SERVER.validateToken,
  handler: {
    fetch(request, env, ctx) {
      if (!ctx.auth.scope.includes("mcp:read")) {
        return insufficientScope(ctx.auth, ["mcp:read"]);
      }
      return mcpHandler(request, env, ctx);
    }
  }
});
