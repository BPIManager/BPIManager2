import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";

describe("verifyTurnstileToken", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("シークレット未設定・トークン空のときは通信せず false を返すこと", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect(await verifyTurnstileToken("t")).toBe(false);
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    expect(await verifyTurnstileToken("")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("success: true のときだけ true を返し、IP を送ること", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    expect(await verifyTurnstileToken("t", "1.2.3.4")).toBe(true);
    const body = fetchMock.mock.calls[0][1].body as URLSearchParams;
    expect(body.get("remoteip")).toBe("1.2.3.4");
    expect(body.get("response")).toBe("t");
  });

  it("success: false・HTTP エラー・通信失敗は false を返すこと", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ success: false }) });
    expect(await verifyTurnstileToken("t")).toBe(false);
    fetchMock.mockResolvedValueOnce({ ok: false });
    expect(await verifyTurnstileToken("t")).toBe(false);
    fetchMock.mockRejectedValueOnce(new Error("net"));
    expect(await verifyTurnstileToken("t")).toBe(false);
  });
});
