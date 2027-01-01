import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ searchUsers: vi.fn(), findIidxIdsByDjName: vi.fn() }));
vi.mock("@/lib/db/aggregates/userProfiles/discovery", () => ({ userDiscoveryRepo: { searchUsers: m.searchUsers } }));
vi.mock("@/lib/arena/djNames", () => ({ findIidxIdsByDjName: m.findIidxIdsByDjName }));
const { registerSearchUsers } = await import("@/lib/mcp/tools/searchUsers");

type Handler = (args: Record<string, unknown>) => Promise<{ content: { text: string }[] }>;
let run: Handler;
registerSearchUsers({ registerTool: (_n: string, _c: unknown, h: Handler) => (run = h) } as never, "me");

describe("search_users", () => {
  beforeEach(() => Object.values(m).forEach((f) => f.mockReset()));

  it("DJ NAME から引いた IIDX ID で BPIM2 のユーザーを探す", async () => {
    m.findIidxIdsByDjName.mockResolvedValue(["12345678"]);
    m.searchUsers.mockResolvedValue([{ userId: "u1" }]);
    const res = await run({ djName: "ABC", version: "33", limit: 5 });
    expect(m.searchUsers).toHaveBeenCalledWith(expect.objectContaining({ viewerId: "me", iidxIds: ["12345678"], limit: 6 }));
    expect(JSON.parse(res.content[1]!.text)).toEqual([{ userId: "u1" }]);
  });

  it("該当なしのとき、非公開の人がいるかどうかを漏らさない", async () => {
    m.searchUsers.mockResolvedValue([]);
    m.findIidxIdsByDjName.mockResolvedValueOnce(["12345678"]).mockResolvedValueOnce([]);
    const inRanking = await run({ djName: "ABC", version: "33", limit: 5 });
    expect(inRanking).toEqual(await run({ djName: "ABC", version: "33", limit: 5 }));
    expect(JSON.stringify(inRanking)).not.toContain("12345678");
  });

  it("ほかの条件も付けて該当なしのときは、条件を外すよう案内する", async () => {
    m.searchUsers.mockResolvedValue([]);
    m.findIidxIdsByDjName.mockResolvedValue(["12345678"]);
    const textOf = async (extra: object) => (await run({ djName: "ABC", version: "33", limit: 5, ...extra })).content[0]!.text;
    expect(await textOf({ arenaClass: "A2" })).toContain("djNameだけで検索し直して");
    expect(await textOf({})).not.toContain("djNameだけで検索し直して");
  });

  it("djName がなければランキングを読まない", async () => {
    m.searchUsers.mockResolvedValue([]);
    await run({ query: "a", version: "33", limit: 5 });
    expect(m.findIidxIdsByDjName).not.toHaveBeenCalled();
    expect(m.searchUsers).toHaveBeenCalledWith(expect.objectContaining({ iidxIds: undefined }));
  });
});
