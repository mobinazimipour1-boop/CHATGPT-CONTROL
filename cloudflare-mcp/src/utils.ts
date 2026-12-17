import { getUpstreamAuthorizeUrl as buildAuthorizeUrl } from "./utils-internal";

export function getUpstreamAuthorizeUrl(options: {
  upstream_url: string;
  client_id: string;
  scope: string;
  redirect_uri: string;
  state?: string;
}) {
  return buildAuthorizeUrl(options);
}

export async function fetchUpstreamAuthToken(options: {
  code: string | undefined;
  upstream_url: string;
  client_secret: string;
  redirect_uri: string;
  client_id: string;
}): Promise<[string, null] | [null, Response]> {
  if (!options.code) return [null, new Response("Missing code", { status: 400 })];

  const response = await fetch(options.upstream_url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: options.client_id,
      client_secret: options.client_secret,
      code: options.code,
      redirect_uri: options.redirect_uri
    })
  });

  if (!response.ok) return [null, new Response("GitHub token exchange failed.", { status: 502 })];

  const body = await response.formData();
  const token = body.get("access_token");
  if (typeof token !== "string" || !token) return [null, new Response("GitHub did not return an access token.", { status: 502 })];
  return [token, null];
}

export type Props = {
  login: string;
  name: string;
};
