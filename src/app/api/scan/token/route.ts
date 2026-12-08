export const dynamic = "force-dynamic";

const API = "https://platform.bodygram.com";
const SCOPES = ["api.platform.bodygram.com/scans:create", "api.platform.bodygram.com/scans:read"];
const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Issues a Bodygram scan token, good for one scan for an hour.
 * The API key stays on the server: only the token and the organisation id (public by design) reach the browser.
 */
export async function POST(request: Request) {
  // Only our own pages may ask (browsers send this header; other sites get "cross-site").
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return Response.json({ error: "forbidden" }, { status: 403, headers: NO_STORE });

  const org = process.env.BODYGRAM_ORG_ID?.trim();
  const key = process.env.BODYGRAM_API_KEY?.trim();
  if (!org || !key) return Response.json({ error: "not_configured" }, { status: 503, headers: NO_STORE });

  try {
    const res = await fetch(`${API}/api/orgs/${encodeURIComponent(org)}/scan-tokens`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: key },
      body: JSON.stringify({ scope: SCOPES, lifetime: 3600, customScanId: "dibra-web" }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error("Bodygram scan token refused", res.status, detail);
      return Response.json({ error: "upstream", status: res.status }, { status: 502, headers: NO_STORE });
    }
    const body = (await res.json()) as { token?: string; expiresAt?: number };
    if (!body.token) return Response.json({ error: "upstream" }, { status: 502, headers: NO_STORE });
    return Response.json({ token: body.token, orgId: org, expiresAt: body.expiresAt ?? null }, { headers: NO_STORE });
  } catch (e) {
    console.error("Bodygram scan token failed", e instanceof Error ? e.message : e);
    return Response.json({ error: "network" }, { status: 502, headers: NO_STORE });
  }
}
