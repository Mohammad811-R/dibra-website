import { bodygramConfig, checkKeys } from "@/lib/bodygram";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Says whether the AI scan is switched on (both Bodygram values are set on the server). Never returns the values.
 * With ?check, it also proves the organisation id and the key are right, without using up a scan:
 * { keys: "ok" | "refused" | "upstream" | "network", checkedAt }.
 */
export async function GET(request: Request) {
  const cfg = bodygramConfig();
  const configured = Boolean(cfg);
  if (!cfg || !new URL(request.url).searchParams.has("check")) {
    return Response.json({ configured }, { headers: NO_STORE });
  }
  const { check, checkedAt } = await checkKeys(cfg);
  return Response.json({ configured, ...check, checkedAt }, { headers: NO_STORE });
}
