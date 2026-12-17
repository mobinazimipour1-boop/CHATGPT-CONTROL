export function getUpstreamAuthorizeUrl({
  upstream_url, client_id, scope, redirect_uri, state
}: {
  upstream_url: string; client_id: string; scope: string; redirect_uri: string; state?: string;
}) {
  const url = new URL(upstream_url);
  url.searchParams.set("client_id", client_id);
  url.searchParams.set("redirect_uri", redirect_uri);
  url.searchParams.set("scope", scope);
  if (state) url.searchParams.set("state", state);
  url.searchParams.set("response_type", "code");
  return url.href;
}
