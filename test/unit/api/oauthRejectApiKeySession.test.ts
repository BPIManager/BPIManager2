import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextApiRequest } from "next";
import { adminAuth } from "@/lib/firebase/admin";

vi.mock("@/lib/firebase/admin", () => ({
  adminAuth: { verifyIdToken: vi.fn() },
}));
vi.mock("@/lib/db/domains/oauth", () => ({ oauthRepo: {} }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: {} }));

const ENDPOINTS = [
  "@/pages/api/oauth/consent",
  "@/pages/api/v1/oauthClient",
  "@/pages/api/v2/oauthClient",
  "@/pages/api/v2/oauthConnections",
];

function createRes() {
  return {
    statusCode: 200,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json() {
      return this;
    },
    setHeader() {
      return this;
    },
  };
}

describe("OAuth 同意・クライアント操作の endpoint", () => {
  beforeEach(() => {
    vi.mocked(adminAuth.verifyIdToken).mockReset();
  });

  it.each(ENDPOINTS)("%s はAPIキー由来のセッションを403で拒否すること", async (path) => {
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValue({
      uid: "u1",
      viaApiKey: true,
    } as never);
    const mod = await import(/* @vite-ignore */ path);
    const req = {
      method: "POST",
      headers: { authorization: "Bearer token" },
      query: {},
      body: {},
    } as unknown as NextApiRequest;
    const res = createRes();

    await mod.default(req, res as never);

    expect(res.statusCode).toBe(403);
  });
});
