import {
  AuthorizationError,
  OAuthAuthorizationServer,
  authorizationErrorRedirect,
  type ConsentDescription
} from "@cloudflare/workers-oauth-provider";
import { WorkerEntrypoint } from "cloudflare:workers";

interface Env {
  OAUTH_KV: KVNamespace;
  GITHUB_CLIENT_ID: SecretsStoreSecret;
  GITHUB_CLIENT_SECRET: SecretsStoreSecret;
}

interface GitHubTokenResponse {
  access_token?: string;
  error?: string;
}

interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
}

const ISSUER = "https://jarvis-auth.jarvis11.workers.dev";
const MCP_RESOURCE = "https://jarvis-mcp.jarvis11.workers.dev/mcp";
const GITHUB_CALLBACK = `${ISSUER}/callback`;
const ALLOWED_GITHUB_LOGIN = "mobinazimipour1-boop";
const SCOPES = ["mcp:read", "offline_access"];

const authorizationServer = new OAuthAuthorizationServer<Env>({
  issuer: ISSUER,
  resources: [MCP_RESOURCE],
  scopesSupported: SCOPES,
  clientIdMetadataDocumentEnabled: true,
  clientRegistrationEndpoint: "/oauth/register"
});

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

function consentPage(details: ConsentDescription, handle: string): string {
  const clientName = escapeHtml(details.clientName);
  const publisher = details.clientDomain
    ? `برنامه منتشرشده توسط <strong>${escapeHtml(details.clientDomain)}</strong>`
    : "هویت ناشر این برنامه از سوی دامنه تأیید نشده است.";
  const scopes = details.scope
    .filter((scope) => SCOPES.includes(scope))
    .map((scope) =>
      `<label><input type="checkbox" name="scope" value="${escapeHtml(scope)}" checked> ${escapeHtml(scope)}</label>`
    ).join("<br>");
  const redirectHost = escapeHtml(details.redirectHost);

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>اجازهٔ اتصال به JARVIS</title>
  <style>
    body{font-family:Segoe UI,Tahoma,sans-serif;background:#f4f6fb;color:#172033;margin:0;padding:24px}
    main{max-width:560px;margin:6vh auto;background:white;border:1px solid #dce2ee;border-radius:16px;padding:24px}
    h1{font-size:22px;margin-top:0}p{line-height:1.9}
    .scope{background:#f7f8fc;border:1px solid #e3e7f0;border-radius:10px;padding:12px;margin:16px 0}
    label{display:block;margin:10px 0}button{padding:10px 18px;border-radius:9px;border:0;margin-left:8px;font-size:15px;cursor:pointer}
    .allow{background:#1d4ed8;color:white}.deny{background:#e5e7eb;color:#172033}
  </style>
</head>
<body>
  <main>
    <h1>اجازهٔ دسترسی به JARVIS</h1>
    <p><strong>${clientName}</strong> درخواست اتصال به JARVIS را دارد.</p>
    <p>${publisher}</p>
    <p>کد مجوز به این نشانی فرستاده می‌شود: <strong dir="ltr">${redirectHost}</strong></p>
    <p>این نسخه فقط وضعیت سرویس را می‌خواند. دسترسی به فایل‌ها، تصویر صفحه، موس، صفحه‌کلید یا اجرای فرمان ندارد.</p>
    <form method="post">
      <input type="hidden" name="handle" value="${escapeHtml(handle)}">
      <section class="scope">
        <strong>مجوزهای درخواستی</strong>
        <p>فقط مجوزهای مورداعتماد را انتخاب کن:</p>
        ${scopes}
      </section>
      <button class="allow" name="decision" value="approve">تأیید دسترسی</button>
      <button class="deny" name="decision" value="deny">رد کردن</button>
    </form>
  </main>
</body>
</html>`;
}

function htmlError(message: string, status = 400): Response {
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>JARVIS OAuth</title><p>${escapeHtml(message)}</p>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
  );
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function makeCodeChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64Url(new Uint8Array(digest));
}

function githubAuthorizeUrl(state: string, challenge: string, clientId: string): string {
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", GITHUB_CALLBACK);
  url.searchParams.set("scope", "read:user");
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.href;
}

async function handleAuthorize(request: Request, env: Env): Promise<Response> {
  const oauth = authorizationServer.getOAuthApi(env);
  const url = new URL(request.url);
  const githubClientId = await env.GITHUB_CLIENT_ID.get();

  try {
    if (request.method === "GET") {
      const authRequest = await oauth.parseAuthRequest(request);
      const details = await oauth.describeConsent(authRequest);
      const consent = await oauth.beginConsent(authRequest);
      consent.headers.set("content-type", "text/html; charset=utf-8");
      consent.headers.set("cache-control", "no-store");
      return new Response(consentPage(details, consent.handle), { headers: consent.headers });
    }

    if (request.method === "POST") {
      const form = await request.formData();
      const handle = String(form.get("handle") ?? "");
      if (!handle) return htmlError("درخواست اجازه معتبر نیست. دوباره تلاش کن.");

      if (form.get("decision") !== "approve") {
        const denied = await oauth.denyConsent(request, handle);
        return new Response(null, { status: 302, headers: denied.headers });
      }

      const selectedScopes = form.getAll("scope").map(String).filter((scope) => SCOPES.includes(scope));
      const approved = await oauth.approveConsent(request, handle, { scope: selectedScopes });

      const verifier = crypto.randomUUID() + crypto.randomUUID();
      const { state, headers } = await oauth.beginUpstream(approved.request, {
        data: { verifier },
        headers: approved.headers
      });
      const challenge = await makeCodeChallenge(verifier);
      headers.set("location", githubAuthorizeUrl(state, challenge, githubClientId));
      return new Response(null, { status: 302, headers });
    }

    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, POST" } });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      if (error.redirectTo) return Response.redirect(error.redirectTo, 302);
      return htmlError(error.description);
    }
    throw error;
  }
}

async function handleCallback(request: Request, env: Env): Promise<Response> {
  const oauth = authorizationServer.getOAuthApi(env);
  let resumed: Awaited<ReturnType<typeof oauth.finishUpstream<{ verifier: string }>>>;
  try {
    resumed = await oauth.finishUpstream<{ verifier: string }>(request);
  } catch (error) {
    if (error instanceof AuthorizationError) return htmlError(error.description);
    throw error;
  }

  const url = new URL(request.url);
  if (url.searchParams.has("error")) {
    resumed.headers.set("location", authorizationErrorRedirect(resumed.request, "access_denied"));
    return new Response(null, { status: 302, headers: resumed.headers });
  }

  const code = url.searchParams.get("code");
  if (!code) return htmlError("کد ورود از GitHub دریافت نشد.", 400);
  const githubClientId = await env.GITHUB_CLIENT_ID.get();
  const githubClientSecret = await env.GITHUB_CLIENT_SECRET.get();

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "accept": "application/json"
    },
    body: JSON.stringify({
      client_id: githubClientId,
      client_secret: githubClientSecret,
      code,
      redirect_uri: GITHUB_CALLBACK,
      code_verifier: resumed.data.verifier
    })
  });

  if (!tokenResponse.ok) return htmlError("ورود GitHub انجام نشد. دوباره تلاش کن.", 502);
  const tokenData = await tokenResponse.json() as GitHubTokenResponse;
  if (!tokenData.access_token) return htmlError("GitHub توکن ورود را صادر نکرد.", 502);

  const userResponse = await fetch("https://api.github.com/user", {
    headers: {
      authorization: `Bearer ${tokenData.access_token}`,
      accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "JARVIS-MCP"
    }
  });

  if (!userResponse.ok) return htmlError("خواندن حساب GitHub ناموفق بود.", 502);
  const user = await userResponse.json() as GitHubUser;

  if (typeof user.login !== "string" || user.login.toLowerCase() !== ALLOWED_GITHUB_LOGIN) {
    resumed.headers.set("location", authorizationErrorRedirect(resumed.request, "access_denied"));
    return new Response(null, { status: 302, headers: resumed.headers });
  }

  const { redirectTo } = await oauth.completeAuthorization({
    request: resumed.request,
    userId: String(user.id),
    metadata: { label: user.login },
    scope: resumed.request.scope,
    props: { login: user.login, name: user.name ?? user.login }
  });

  resumed.headers.set("location", redirectTo);
  return new Response(null, { status: 302, headers: resumed.headers });
}

export default class JarvisAuthServer extends WorkerEntrypoint<Env> {
  async fetch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname;

    if (path === "/healthz" && request.method === "GET") {
      return Response.json({ ok: true, service: "JARVIS authorization server" });
    }
    if (path === "/authorize") return handleAuthorize(request, this.env);
    if (path === "/callback") return handleCallback(request, this.env);

    return authorizationServer.fetch(request, this.env, this.ctx);
  }

  validateToken(resource: string, token: string) {
    return authorizationServer.validateToken(resource, token, this.env);
  }
}
