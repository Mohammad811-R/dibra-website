import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bodygramConfig, checkKeys, KEY_CHECK_EVERY_MS, requestScanToken, resetKeyCheck, SCOPE_CREATE } from "./bodygram";

const cfg = { org: "org_test", key: "secret-key" };
const req = { scope: [SCOPE_CREATE], lifetime: 60, customScanId: "t" };

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status })) as unknown as typeof fetch;
}

beforeEach(() => {
  resetKeyCheck();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("bodygramConfig", () => {
  it("needs both values, trimmed", () => {
    expect(bodygramConfig({ BODYGRAM_ORG_ID: " org_1 ", BODYGRAM_API_KEY: " k " })).toEqual({ org: "org_1", key: "k" });
    expect(bodygramConfig({ BODYGRAM_ORG_ID: "org_1" })).toBeNull();
    expect(bodygramConfig({ BODYGRAM_ORG_ID: " ", BODYGRAM_API_KEY: "k" })).toBeNull();
  });
});

describe("requestScanToken", () => {
  it("posts the scope, lifetime and id with the key in Authorization", async () => {
    const f = fakeFetch(200, { token: "jwt", expiresAt: 123 });
    await expect(requestScanToken(cfg, req, f)).resolves.toEqual({ ok: true, token: "jwt", expiresAt: 123 });
    const [url, init] = (f as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("https://platform.bodygram.com/api/orgs/org_test/scan-tokens");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("secret-key");
    expect(JSON.parse(init.body)).toEqual({ scope: [SCOPE_CREATE], lifetime: 60, customScanId: "t" });
  });

  it("calls a 401, 403 or 404 refused, other errors upstream", async () => {
    await expect(requestScanToken(cfg, req, fakeFetch(401, "no"))).resolves.toEqual({ ok: false, kind: "refused", status: 401 });
    await expect(requestScanToken(cfg, req, fakeFetch(404, "no"))).resolves.toEqual({ ok: false, kind: "refused", status: 404 });
    await expect(requestScanToken(cfg, req, fakeFetch(500, "no"))).resolves.toEqual({ ok: false, kind: "upstream", status: 500 });
    await expect(requestScanToken(cfg, req, fakeFetch(200, { nope: 1 }))).resolves.toEqual({ ok: false, kind: "upstream", status: 200 });
  });

  it("calls a thrown fetch a network problem, and never logs the key", async () => {
    const f = vi.fn(async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    await expect(requestScanToken(cfg, req, f)).resolves.toEqual({ ok: false, kind: "network" });
    const logged = JSON.stringify((console.error as unknown as ReturnType<typeof vi.fn>).mock.calls);
    expect(logged).not.toContain("secret-key");
  });
});

describe("checkKeys", () => {
  it("says ok when Bodygram issues a token, and asks again only after a minute", async () => {
    let t = 1_000_000;
    const f = fakeFetch(200, { token: "jwt", expiresAt: 1 });
    const first = await checkKeys(cfg, f, () => t);
    expect(first.check).toEqual({ keys: "ok" });
    t += KEY_CHECK_EVERY_MS - 1;
    await checkKeys(cfg, f, () => t);
    expect(f).toHaveBeenCalledTimes(1);
    t += 2;
    await checkKeys(cfg, f, () => t);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("reports a refused key with its status", async () => {
    const { check } = await checkKeys(cfg, fakeFetch(403, "bad key"));
    expect(check).toEqual({ keys: "refused", status: 403 });
  });
});
