(() => {
  const API = "https://doom-infinity-war-multiplayer.jarvis11.workers.dev";
  const $ = id => document.getElementById(id);
  let socket = null;
  let role = null;
  let connected = false;

  function note(message) {
    const log = $("log");
    const p = document.createElement("p");
    p.textContent = message;
    log.prepend(p);
  }
  function status(message) { $("onlineStatus").textContent = message; }
  function setOnlineMode(enabled) {
    $("soloActions").hidden = enabled;
    $("onlineActions").hidden = !enabled;
    $("onlineActions").hidden = !enabled;
    document.body.classList.toggle("online-mode", enabled);
  }
  function connect(code, playerRole) {
    role = playerRole;
    status("در حال اتصال به اتاق…");
    const wsUrl = API.replace(/^https:/, "wss:") + "/ws?room=" + encodeURIComponent(code) + "&role=" + role;
    socket = new WebSocket(wsUrl);
    socket.addEventListener("open", () => {
      connected = true;
      $("roomCode").textContent = code;
      $("roomInfo").hidden = false;
      setOnlineMode(true);
      status(role === "doom" ? "تو دکتر دوم هستی؛ منتظر بازیکن اونجرز…" : "تو تیم اونجرز هستی؛ اتصال برقرار شد!");
    });
    socket.addEventListener("message", event => {
      let packet;
      try { packet = JSON.parse(event.data); } catch { return; }
      if (packet.type !== "state") return;
      const s = packet.state;
      window.dispatchEvent(new CustomEvent("online-game-state", { detail: s }));
      const players = s.players.doom && s.players.avengers ? "هر دو بازیکن متصل‌اند" : "منتظر بازیکن دوم…";
      const turnText = s.over ? "بازی تمام شد" : (s.turn === role ? "نوبت توست!" : "نوبت بازیکن مقابل است");
      status(players + " • " + turnText);
      $("onlineActions").querySelectorAll("[data-online-action]").forEach(button => {
        button.disabled = !connected || s.turn !== role || s.over;
      });
      $("onlineActions").querySelectorAll("[data-role]").forEach(group => {
        group.hidden = group.dataset.role !== role;
      });
    });
    socket.addEventListener("close", () => {
      connected = false;
      status("اتصال قطع شد. می‌توانی دوباره با کد اتاق وصل شوی.");
      $("onlineActions").querySelectorAll("button").forEach(b => b.disabled = true);
    });
    socket.addEventListener("error", () => status("اتصال ناموفق بود؛ سرور یا اینترنت را بررسی کن."));
  }

  $("createRoom").addEventListener("click", async () => {
    try {
      status("در حال ساخت اتاق…");
      const response = await fetch(API + "/api/rooms", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "خطا در ساخت اتاق");
      connect(data.code, "doom");
    } catch (error) { status(error.message || "ساخت اتاق انجام نشد."); }
  });

  $("joinRoom").addEventListener("click", () => {
    const code = $("joinCode").value.trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
      status("کد اتاق باید ۶ حرف یا عدد باشد.");
      return;
    }
    connect(code, "avengers");
  });

  $("onlineActions").querySelectorAll("[data-online-action]").forEach(button => {
    button.addEventListener("click", () => {
      if (socket && connected && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "action", action: button.dataset.onlineAction }));
      }
    });
  });

  $("leaveRoom").addEventListener("click", () => {
    if (socket) socket.close();
    socket = null;
    role = null;
    connected = false;
    $("roomInfo").hidden = true;
    setOnlineMode(false);
    status("از بازی آنلاین خارج شدی.");
  });
})();