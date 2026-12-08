export const dynamic = "force-dynamic";

/** Says whether the AI scan is switched on (both Bodygram values are set on the server). Never returns the values. */
export function GET() {
  const configured = Boolean(process.env.BODYGRAM_ORG_ID?.trim() && process.env.BODYGRAM_API_KEY?.trim());
  return Response.json({ configured }, { headers: { "Cache-Control": "no-store" } });
}
