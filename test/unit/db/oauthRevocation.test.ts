import { afterEach, describe, expect, it, vi } from "vitest";
import { callsFor, createDbSpy, createTransactionalDbSpy } from "../helpers/dbQuerySpy";

const { dbHolder } = vi.hoisted(() => ({ dbHolder: { current: null as unknown } }));
vi.mock("@/lib/db", () => ({
  get db() {
    return (dbHolder.current as { db: unknown }).db;
  },
}));

const { oauthRepo } = await import("@/lib/db/domains/oauth");
const { deleteUserOAuthClient, reissueUserOAuthClient, revokeOAuthConnection } = await import("@/lib/db/orchestrators/oauthRevocation");

afterEach(() => vi.restoreAllMocks());

const setup = (trxResult?: unknown) => {
  const spy = createTransactionalDbSpy(trxResult);
  dbHolder.current = spy;
  const tables = () => callsFor(spy.calls, "deleteFrom").map((c) => c.args[0]);
  const wheres = () => callsFor(spy.calls, "where").map((c) => c.args);
  return { ...spy, tables, wheres };
};

describe("OAuth の失効", () => {
  it("クライアントの削除で、認可コードとトークンも同じトランザクションで消す", async () => {
    const s = setup({ clientId: "c1" });
    await deleteUserOAuthClient("u1");
    expect(s.tables()).toEqual(["oauthAuthorizationCodes", "oauthAccessTokens", "oauthClients"]);
    expect(s.wheres().filter((w) => w[0] === "clientId")).toEqual([["clientId", "=", "c1"], ["clientId", "=", "c1"]]);
  });

  it("クライアントがなければ何も消さない", async () => {
    const s = setup(undefined);
    await deleteUserOAuthClient("u1");
    expect(s.tables()).toEqual([]);
  });

  it("再発行では、前の clientId の分を消してから上書きする", async () => {
    const s = setup({ clientId: "old" });
    const grants = vi.spyOn(oauthRepo, "deleteGrants");
    await reissueUserOAuthClient({ userId: "u1", clientId: "new", clientSecret: "secret", redirectUris: [] });
    expect(grants).toHaveBeenCalledWith(s.trx, "old");
    expect(callsFor(s.calls, "insertInto").map((c) => c.args[0])).toEqual(["oauthClients"]);
  });

  it("連携の解除は、本人の分だけを対象にし、クライアントは消さない", async () => {
    const s = setup();
    const grants = vi.spyOn(oauthRepo, "deleteGrants");
    await revokeOAuthConnection("u1", "c1");
    expect(grants).toHaveBeenCalledWith(s.trx, "c1", "u1");
    expect(s.tables()).toEqual(["oauthAuthorizationCodes", "oauthAccessTokens"]);
    // $if の条件が真で、利用者での絞り込みが付く
    expect(callsFor(s.calls, "$if").map((c) => c.args[0])).toEqual([true, true]);
  });

  it("トークンの照合では、発行元のクライアントが残っていることを確かめる", async () => {
    const spy = createDbSpy(undefined);
    dbHolder.current = spy;
    await oauthRepo.findAccessToken("t");
    expect(callsFor(spy.calls, "innerJoin")[0]!.args).toEqual(["oauthClients as c", "c.clientId", "t.clientId"]);
  });
});
