import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "firebase/auth";
import { apiErrorMessageOf, mutateV2 } from "@/services/swr/fetchV2";
import { respondToFollowRequest, submitFollowRequest } from "@/services/swr/follows/followRequests";
import { voteSongPattern } from "@/services/swr/songs/patternVotes";
import { submitOAuthConsent } from "@/services/swr/oauth/authorize";

const fetchMock = vi.fn();
const fbUser = { uid: "me", getIdToken: async () => "tok" } as unknown as User;
const respond = (status: number, json: unknown) =>
  fetchMock.mockResolvedValue({ ok: status < 400, status, json: async () => json });
const okBody = (body: unknown) => respond(200, { error: false, body });
const lastCall = () => fetchMock.mock.calls.at(-1)! as [string, RequestInit];

beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("mutateV2", () => {
  it("認証を付けて送り、エンベロープの body を返す", async () => {
    okBody({ id: 1 });
    expect(await mutateV2("/x", "POST", fbUser, { a: 1 })).toEqual({ id: 1 });
    const [, init] = lastCall();
    expect(init).toMatchObject({ method: "POST", body: '{"a":1}' });
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
  });

  it("失敗したら API のエラー文を持つ Error を投げ、通信の失敗とは区別できる", async () => {
    respond(409, { error: true, errorMessage: "送信済みです", body: null });
    const error = await submitFollowRequest(fbUser, "t").catch((e) => e);
    expect(error.status).toBe(409);
    expect(apiErrorMessageOf(error)).toBe("送信済みです");
    expect(apiErrorMessageOf(new TypeError("Failed to fetch"))).toBeUndefined();
  });
});

describe("宛先とメソッド", () => {
  const base = { createdAt: "", requesterId: "r1", requesterName: "", requesterImage: null };
  it("承認待ちは kind で宛先を分ける", async () => {
    okBody(null);
    await respondToFollowRequest(fbUser, { ...base, kind: "request", id: 7 }, true);
    expect(lastCall()[0]).toBe("/api/v2/users/me/follow-requests/7");
    expect(lastCall()[1].method).toBe("POST");
    await respondToFollowRequest(fbUser, { ...base, kind: "legacy" }, false);
    expect(lastCall()[0]).toBe("/api/v2/users/me/followers/r1");
    expect(lastCall()[1].method).toBe("DELETE");
  });

  it("並びへの投票は、null なら本文なしの取り消しになる", async () => {
    okBody(null);
    await voteSongPattern(fbUser, 3, "1234567", "upvote");
    expect(lastCall()).toMatchObject(["/api/v2/songs/3/patterns/1234567/vote", { method: "POST", body: '{"voteType":"upvote"}' }]);
    await voteSongPattern(fbUser, 3, "1234567", null);
    expect(lastCall()[1]).toMatchObject({ method: "DELETE", body: undefined });
  });
});

describe("submitOAuthConsent", () => {
  it("共通エンベロープでない応答から、戻り先かエラー文を返す", async () => {
    respond(200, { redirectUrl: "https://a.example/cb" });
    expect(await submitOAuthConsent(fbUser, {})).toEqual({ redirectUrl: "https://a.example/cb" });
    respond(400, { message: "Unknown client_id" });
    expect(await submitOAuthConsent(fbUser, {})).toEqual({ message: "Unknown client_id" });
  });
});
