import { describe, it, expect, vi, beforeEach } from "vitest";
import { createHash } from "crypto";
import type { NextApiRequest } from "next";
import { hashCredential } from "@/utils/common/hashCredential";

const repo = vi.hoisted(() => ({
  findAuthorizationCode: vi.fn(),
  consumeAuthorizationCode: vi.fn(),
  findClientById: vi.fn(),
  createAccessToken: vi.fn(),
}));
vi.mock("@/lib/db/domains/oauth", () => ({ oauthRepo: repo }));

import handler from "@/pages/api/oauth/token";

const VERIFIER = "v".repeat(43);
const CHALLENGE = createHash("sha256").update(VERIFIER).digest("base64url");
const REDIRECT = "https://example.com/cb";

function createRes() {
  return {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
    setHeader() {
      return this;
    },
  };
}

function call(body: Record<string, unknown>, headers: Record<string, string> = {}) {
  const req = {
    method: "POST",
    headers: { "x-forwarded-for": `1.1.1.${Math.floor(Math.random() * 250)}`, ...headers },
    body: {
      grant_type: "authorization_code",
      code: "code1",
      redirect_uri: REDIRECT,
      code_verifier: VERIFIER,
      ...body,
    },
    socket: {},
  } as unknown as NextApiRequest;
  const res = createRes();
  return handler(req, res as never).then(() => res);
}

describe("POST /api/oauth/token", () => {
  beforeEach(() => {
    Object.values(repo).forEach((f) => f.mockReset());
    repo.findAuthorizationCode.mockResolvedValue({
      clientId: "c1",
      redirectUri: REDIRECT,
      codeChallenge: CHALLENGE,
      userId: "u1",
    });
    repo.consumeAuthorizationCode.mockResolvedValue({});
    repo.findClientById.mockResolvedValue({ clientId: "c1", userId: null });
  });

  it("検証がすべて通ったときだけ認可コードを消費してトークンを発行すること", async () => {
    const res = await call({ client_id: "c1" });
    expect(res.statusCode).toBe(200);
    expect(repo.consumeAuthorizationCode).toHaveBeenCalledWith("code1");
  });

  it("client_secret が誤っているとき、認可コードを消費しないこと", async () => {
    repo.findClientById.mockResolvedValue({
      clientId: "c1",
      userId: "owner",
      clientSecret: hashCredential("right"),
    });
    const res = await call({ client_id: "c1", client_secret: "wrong" });
    expect(res.statusCode).toBe(401);
    expect(repo.consumeAuthorizationCode).not.toHaveBeenCalled();
  });

  it("認可コードの発行後に削除されたクライアントには発行しないこと", async () => {
    repo.findClientById.mockResolvedValue(null);
    const res = await call({ client_id: "c1" });
    expect(res.statusCode).toBe(401);
    expect(repo.consumeAuthorizationCode).not.toHaveBeenCalled();
    expect(repo.createAccessToken).not.toHaveBeenCalled();
  });

  it("PKCE が一致しないとき、認可コードを消費しないこと", async () => {
    const res = await call({ client_id: "c1", code_verifier: "x".repeat(43) });
    expect(res.statusCode).toBe(400);
    expect(repo.consumeAuthorizationCode).not.toHaveBeenCalled();
  });

  it("redirect_uri が一致しないとき、認可コードを消費しないこと", async () => {
    const res = await call({ client_id: "c1", redirect_uri: "https://evil.example/cb" });
    expect(res.statusCode).toBe(400);
    expect(repo.consumeAuthorizationCode).not.toHaveBeenCalled();
  });

  it("消費の競合に負けたときは invalid_grant を返しトークンを発行しないこと", async () => {
    repo.consumeAuthorizationCode.mockResolvedValue(null);
    const res = await call({ client_id: "c1" });
    expect(res.statusCode).toBe(400);
    expect(repo.createAccessToken).not.toHaveBeenCalled();
  });

  describe("client_secret_basic", () => {
    const basic = (id: string, secret: string) =>
      `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`;

    beforeEach(() => {
      repo.findClientById.mockResolvedValue({
        clientId: "c1",
        userId: "owner",
        clientSecret: hashCredential("right"),
      });
    });

    it("body に client_id が無くても Basic ヘッダーだけで発行できること", async () => {
      const res = await call({}, { authorization: basic("c1", "right") });
      expect(res.statusCode).toBe(200);
    });

    it("Basic と body の client_id が食い違うときは invalid_client を返すこと", async () => {
      const res = await call(
        { client_id: "c2" },
        { authorization: basic("c1", "right") },
      );
      expect(res.statusCode).toBe(401);
      expect(repo.consumeAuthorizationCode).not.toHaveBeenCalled();
    });

    it("Basic も body の client_id も無いときは invalid_client を返すこと", async () => {
      const res = await call({});
      expect(res.statusCode).toBe(401);
    });
  });
});
