 "use strict";

const http = require("node:http");

const PORT = Number.parseInt(process.env.PORT || "10000", 10);
const HOST = "0.0.0.0";
const VERSION = "0.1.0";

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer"
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let pathname;

  try {
    pathname = new URL(req.url || "/", "http://localhost").pathname;
  } catch {
    return sendJson(res, 400, { ok: false, error: "bad_request" });
  }

  if (req.method === "GET" && pathname === "/") {
    return sendJson(res, 200, {
      name: "JARVIS CONTROL API",
      status: "online",
      version: VERSION,
      message: "The JARVIS web service is running."
    });
  }

  if (req.method === "GET" && pathname === "/healthz") {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "GET" && pathname === "/api/status") {
    return sendJson(res, 200, {
      service: "JARVIS CONTROL API",
      status: "online",
      version: VERSION,
      integrations: {
        chatgpt: false,
        windowsCompanion: false
      },
      capabilities: {
        statusReporting: true,
        remoteComputerControl: false,
        commandExecution: false
      },
      note: "This is the safe starter backend. ChatGPT and Windows integrations are not connected yet."
    });
  }

  if (req.method === "POST" && pathname === "/api/command") {
    return sendJson(res, 501, {
      ok: false,
      error: "not_implemented",
      message: "Remote commands are disabled in this starter backend. No computer commands are executed."
    });
  }

  return sendJson(res, 404, { ok: false, error: "not_found" });
});

server.listen(PORT, HOST, () => {
  console.log(`JARVIS CONTROL API listening on ${HOST}:${PORT}`);
});

server.on("error", (error) => {
  console.error("Server error:", error);
  process.exitCode = 1;
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
