import { DurableObject } from "cloudflare:workers";

const ORIGINS = new Set([
  "https://mobinazimipour1-boop.github.io",
  "https://chatgpt-control.onrender.com",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "https://localhost",
  "capacitor://localhost",
  "null"
]);
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
  if (ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) }
  });
}
function makeCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => CODE_CHARS[b % CODE_CHARS.length]).join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (url.pathname === "/health") return json({ ok: true, service: "doom-infinity-war-multiplayer" }, 200, origin);

    if (url.pathname === "/api/rooms" && request.method === "POST") {
      if (origin && !ORIGINS.has(origin)) return json({ error: "Origin not allowed" }, 403, origin);
      let code;
      let stub;
      for (let attempt = 0; attempt < 5; attempt++) {
        code = makeCode();
        stub = env.ROOMS.getByName(code);
        const response = await stub.fetch("https://room.internal/create", { method: "POST" });
        if (response.status === 201) return json({ code }, 201, origin);
        if (response.status !== 409) return json({ error: "Could not create room" }, 500, origin);
      }
      return json({ error: "Please try again" }, 503, origin);
    }

    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
        return json({ error: "WebSocket upgrade required" }, 426, origin);
      }
      if (origin && !ORIGINS.has(origin)) return json({ error: "Origin not allowed" }, 403, origin);
      const code = (url.searchParams.get("room") || "").toUpperCase();
      const role = url.searchParams.get("role");
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code) || !["doom", "avengers"].includes(role)) {
        return json({ error: "Invalid room or player role" }, 400, origin);
      }
      return env.ROOMS.getByName(code).fetch(request);
    }
    return json({ error: "Not found" }, 404, origin);
  }
};

export class GameRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/create" && request.method === "POST") {
      if (await this.ctx.storage.get("state")) return new Response("Room exists", { status: 409 });
      const state = {
        doomHp: 100, teamHp: 150, energy: 3, doomShield: false,
        teamGuard: false, turn: "doom", over: false,
        players: { doom: true, avengers: false },
        log: ["اتاق ساخته شد؛ منتظر بازیکن اونجرز هستیم."]
      };
      await this.ctx.storage.put("state", state);
      await this.ctx.storage.setAlarm(Date.now() + 2 * 60 * 60 * 1000);
      return Response.json({ ok: true }, { status: 201 });
    }

    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }
    const role = url.searchParams.get("role");
    if (!["doom", "avengers"].includes(role)) return new Response("Invalid role", { status: 400 });
    const state = await this.ctx.storage.get("state");
    if (!state) return new Response("Room not found or expired", { status: 404 });

    const active = this.ctx.getWebSockets().some(ws => ws.deserializeAttachment()?.role === role);
    if (active) return new Response("That seat is already occupied", { status: 409 });
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role });
    state.players[role] = true;
    state.log.unshift(role === "doom" ? "دکتر دوم وارد اتاق شد." : "بازیکن اونجرز وارد اتاق شد.");
    await this.ctx.storage.put("state", state);
    this.broadcast({ type: "state", state });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== "string" || message.length > 1000) return;
    let data;
    try { data = JSON.parse(message); } catch { return; }
    if (data.type !== "action" || typeof data.action !== "string") return;
    const role = ws.deserializeAttachment()?.role;
    const state = await this.ctx.storage.get("state");
    if (!state || state.over || !role || state.turn !== role) return;

    const addLog = text => state.log.unshift(text);
    if (role === "doom") {
      if (data.action === "attack" && state.energy >= 1) {
        state.energy -= 1;
        state.teamHp = Math.max(0, state.teamHp - (state.teamGuard ? 10 : 20));
        state.teamGuard = false;
        addLog("دکتر دوم حملهٔ انرژی انجام داد.");
      } else if (data.action === "stone" && state.energy >= 3) {
        state.energy -= 3;
        state.teamHp = Math.max(0, state.teamHp - (state.teamGuard ? 18 : 35));
        state.teamGuard = false;
        addLog("قدرت خیالی سنگ بی‌نهایت فعال شد!");
      } else if (data.action === "shield") {
        state.doomShield = true;
        state.energy = Math.min(5, state.energy + 1);
        addLog("سپر دکتر دوم فعال شد.");
      } else if (data.action === "heal") {
        state.doomHp = Math.min(100, state.doomHp + 12);
        state.energy = Math.min(5, state.energy + 2);
        addLog("دکتر دوم سلامتی و انرژی بازیابی کرد.");
      } else return;
      state.turn = "avengers";
    } else {
      if (data.action === "strike") {
        const damage = state.doomShield ? 8 : 18;
        state.doomHp = Math.max(0, state.doomHp - damage);
        state.doomShield = false;
        addLog("اونجرز ضدحمله کردند.");
      } else if (data.action === "guard") {
        state.teamGuard = true;
        addLog("سپر تیم اونجرز فعال شد.");
      } else if (data.action === "recover") {
        state.teamHp = Math.min(150, state.teamHp + 12);
        addLog("تیم اونجرز سلامتی بازیابی کرد.");
      } else return;
      state.turn = "doom";
    }
    if (state.doomHp <= 0 || state.teamHp <= 0) {
      state.over = true;
      state.turn = "none";
      addLog(state.teamHp <= 0 ? "دکتر دوم پیروز شد!" : "اونجرز پیروز شدند!");
    }
    state.log = state.log.slice(0, 10);
    await this.ctx.storage.put("state", state);
    this.broadcast({ type: "state", state });
  }

  async webSocketClose(ws) {
    const role = ws.deserializeAttachment()?.role;
    const state = await this.ctx.storage.get("state");
    if (!state || !role) return;
    state.players[role] = false;
    state.log.unshift(role === "doom" ? "بازیکن دکتر دوم قطع شد." : "بازیکن اونجرز قطع شد.");
    await this.ctx.storage.put("state", state);
    this.broadcast({ type: "state", state });
  }

  broadcast(payload) {
    const message = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.send(message); } catch {}
    }
  }

  async alarm() {
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.close(1000, "Room expired"); } catch {}
    }
    await this.ctx.storage.deleteAll();
  }
}
