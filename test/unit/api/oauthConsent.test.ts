import { beforeEach, describe, expect, it, vi } from "vitest";

const repo = vi.hoisted(() => ({ findClientById: vi.fn(), createAuthorizationCode: vi.fn() }));
vi.mock("@/lib/db/domains/oauth", () => ({ oauthRepo: repo }));

import { handleOAuthConsent } from "@/lib/subhandlers/oauth/consent";

const body = {
  client_id: "c1",
  redirect_uri: "https://example.com/cb?a=1",
  code_challenge: "x".repeat(43),
  code_challenge_method: "S256" as const,
  state: "s&t",
};

beforeEach(() => {
  vi.resetAllMocks();
  repo.findClientById.mockResolvedValue({ redirectUris: [body.redirect_uri] });
});

describe("handleOAuthConsent", () => {
  it("認可コードを同意した利用者で発行し、state を付けて戻す", async () => {
    const { status, body: res } = await handleOAuthConsent("u1", body);
    expect(status).toBe(200);
    const saved = repo.createAuthorizationCode.mock.calls[0]![0];
    expect(saved).toMatchObject({ userId: "u1", clientId: "c1", redirectUri: body.redirect_uri });
    const url = new URL(res.redirectUrl as string);
    expect(Object.fromEntries(url.searchParams)).toEqual({ a: "1", code: saved.code, state: "s&t" });
  });

  it("未登録のクライアント・redirect_uri には発行しない", async () => {
    expect((await handleOAuthConsent("u1", { ...body, redirect_uri: "https://evil.example/cb" })).status).toBe(400);
    repo.findClientById.mockResolvedValue(null);
    expect((await handleOAuthConsent("u1", body)).status).toBe(400);
    expect(repo.createAuthorizationCode).not.toHaveBeenCalled();
  });
});
