"use strict";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer"
    }
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return json({
        name: "JARVIS CONTROL",
        status: "online",
        note: "Cloudflare Worker starter is running. Authenticated MCP and Windows control are not enabled."
      });
    }

    if (request.method === "GET" && url.pathname === "/healthz") {
      return json({ ok: true });
    }

    if (request.method === "GET" && url.pathname === "/api/status") {
      return json({
        service: "JARVIS CONTROL",
        status: "online",
        integrations: {
          chatgpt: false,
          windowsCompanion: false
        },
        capabilities: {
          statusReporting: true,
          authenticatedMcp: false,
          remoteComputerControl: false,
          commandExecution: false
        },
        note: "This endpoint reports status only. No computer commands, files, screenshots, or credentials are accessed."
      });
    }

    if (url.pathname === "/mcp") {
      return json({
        ok: false,
        error: "not_ready",
        message: "The authenticated MCP endpoint is not enabled yet."
      }, 501);
    }

    return json({ ok: false, error: "not_found" }, 404);
  }
};
