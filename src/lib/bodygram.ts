/**
 * Server-only helpers for Bodygram (the AI phone scan).
 * The API key is read from the server's environment and never leaves the server.
 */

export const BODYGRAM_API = "https://platform.bodygram.com";
export const SCOPE_CREATE = "api.platform.bodygram.com/scans:create";
export const SCOPE_READ = "api.platform.bodygram.com/scans:read";

export interface BodygramConfig {
  org: string;
  key: string;
}

/** Both values set on the server (Vercel: BODYGRAM_ORG_ID and BODYGRAM_API_KEY), or null. */
export function bodygramConfig(env: Record<string, string | undefined> = process.env): BodygramConfig | null {
  const org = env.BODYGRAM_ORG_ID?.trim();
  const key = env.BODYGRAM_API_KEY?.trim();
  return org && key ? { org, key } : null;
}

export type TokenResult =
  | { ok: true; token: string; expiresAt: number | null }
  /** refused: Bodygram said no to the key or the organisation (401/403/404). */
  | { ok: false; kind: "refused" | "upstream" | "network"; status?: number };

export interface TokenRequest {
  scope: string[];
  /** Seconds. */
  lifetime: number;
  customScanId: string;
}

/**
 * Asks Bodygram for a scan token. A token only allows a scan; issuing one does not use up a scan.
 * Errors are logged without the key.
 */
export async function requestScanToken(
  cfg: BodygramConfig,
  req: TokenRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<TokenResult> {
  try {
    const res = await fetchImpl(`${BODYGRAM_API}/api/orgs/${encodeURIComponent(cfg.org)}/scan-tokens`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: cfg.key },
      body: JSON.stringify({ scope: req.scope, lifetime: req.lifetime, customScanId: req.customScanId }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error("Bodygram scan token refused", res.status, detail);
      const refused = res.status === 401 || res.status === 403 || res.status === 404;
      return { ok: false, kind: refused ? "refused" : "upstream", status: res.status };
    }
    const body = (await res.json().catch(() => ({}))) as { token?: unknown; expiresAt?: unknown };
    if (typeof body.token !== "string" || !body.token) return { ok: false, kind: "upstream", status: res.status };
    return { ok: true, token: body.token, expiresAt: typeof body.expiresAt === "number" ? body.expiresAt : null };
  } catch (e) {
    console.error("Bodygram scan token failed", e instanceof Error ? e.message : e);
    return { ok: false, kind: "network" };
  }
}

/** One real check against Bodygram per minute at most (per server instance). */
export const KEY_CHECK_EVERY_MS = 60_000;

export type KeyCheck = { keys: "ok" } | { keys: "refused" | "upstream" | "network"; status?: number };

let lastCheck: { at: number; check: KeyCheck } | null = null;

/** Tests only: forget the cached check. */
export function resetKeyCheck() {
  lastCheck = null;
}

/**
 * Proves the organisation id and the key are right by asking for a one-minute token
 * (thrown away, and issuing it uses up no scan). Cached for a minute.
 */
export async function checkKeys(
  cfg: BodygramConfig,
  fetchImpl: typeof fetch = fetch,
  now: () => number = Date.now,
): Promise<{ check: KeyCheck; checkedAt: string }> {
  if (!lastCheck || now() - lastCheck.at > KEY_CHECK_EVERY_MS) {
    const r = await requestScanToken(cfg, { scope: [SCOPE_CREATE], lifetime: 60, customScanId: "dibra-web-check" }, fetchImpl);
    const check: KeyCheck = r.ok ? { keys: "ok" } : { keys: r.kind, ...(r.status ? { status: r.status } : {}) };
    lastCheck = { at: now(), check };
  }
  return { check: lastCheck.check, checkedAt: new Date(lastCheck.at).toISOString() };
}
