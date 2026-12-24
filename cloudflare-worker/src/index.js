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

function constantTimeEqual(a, b) {
  const left = new TextEncoder().encode(a);
  const right = new TextEncoder().encode(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}

function authorized(request, env) {
  const expected = env.PHONE_BRIDGE_TOKEN;
  const header = request.headers.get("authorization") || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7) : "";
  return Boolean(expected && supplied && constantTimeEqual(supplied, expected));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return json({
        name: "JARVIS CONTROL",
        status: "online",
        phoneBridge: "battery-status endpoint available",
        note: "Set the PHONE_BRIDGE_TOKEN Worker secret before pairing an Android device. No remote phone commands are enabled."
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
          windowsCompanion: false,
          androidPhone: Boolean(env.PHONE_BRIDGE_TOKEN)
        },
        capabilities: {
          statusReporting: true,
          phoneBatteryHeartbeat: true,
          authenticatedMcp: false,
          remoteComputerControl: false,
          remotePhoneCommands: false
        },
        note: "Android can send battery status over HTTPS after owner token setup. No arbitrary commands, files, screenshots, microphone, or camera access."
      });
    }

    if (request.method === "POST" && url.pathname === "/api/phone/heartbeat") {
      if (!env.PHONE_BRIDGE_TOKEN) {
        return json({ ok: false, error: "phone_bridge_not_configured" }, 503);
      }
      if (!authorized(request, env)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_json" }, 400);
      }

      const batteryLevel = body?.batteryLevel;
      const charging = body?.charging;
      if (!Number.isInteger(batteryLevel) || batteryLevel < 0 || batteryLevel > 100 ||
          typeof charging !== "boolean") {
        return json({ ok: false, error: "invalid_battery_payload" }, 400);
      }

      return json({
        ok: true,
        received: true,
        device: "android",
        batteryLevel,
        charging,
        receivedAt: new Date().toISOString(),
        note: "Battery heartbeat received. This endpoint does not execute phone commands."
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
