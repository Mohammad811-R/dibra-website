import { bodygramConfig, requestScanToken, SCOPE_CREATE, SCOPE_READ } from "@/lib/bodygram";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Issues a Bodygram scan token, good for one scan for an hour.
 * The API key stays on the server: only the token and the organisation id (public by design) reach the browser.
 */
export async function POST(request: Request) {
  // Only our own pages may ask (browsers send this header; other sites get "cross-site").
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return Response.json({ error: "forbidden" }, { status: 403, headers: NO_STORE });

  const cfg = bodygramConfig();
  if (!cfg) return Response.json({ error: "not_configured" }, { status: 503, headers: NO_STORE });

  const r = await requestScanToken(cfg, { scope: [SCOPE_CREATE, SCOPE_READ], lifetime: 3600, customScanId: "dibra-web" });
  if (!r.ok) {
    const error = r.kind === "network" ? "network" : "upstream";
    return Response.json({ error, status: r.status ?? null }, { status: 502, headers: NO_STORE });
  }
  return Response.json({ token: r.token, orgId: cfg.org, expiresAt: r.expiresAt }, { headers: NO_STORE });
}
