import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rows: [] as object[], rivals: new Set<string>(), bpi: 25 as number | null }));

vi.mock("@/lib/db/aggregates/elementRanking", () => ({ elementRankingRepo: { getAll: async () => h.rows, getViewableRivalIds: async () => h.rivals } }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getDisplayInfo: async (id: string) => user(id) } }));
vi.mock("@/lib/elementTendency/index", () => ({ getElementBpi: async () => h.bpi }));

import { getElementRanking } from "@/lib/elementTendency/ranking";

const user = (userId: string, isPublic = 1) => ({ userId, userName: `名前${userId}`, profileImage: "x.png", isPublic });
const row = (userId: string, totalBpi: number, isPublic = 1) => ({ ...user(userId, isPublic), totalBpi });

beforeEach(() => {
  h.rows = [row("a", 30), row("b", 20), row("c", 20), row("hidden", 10, 0), row("target", 0)];
  h.rivals = new Set(["b"]);
  h.bpi = 25;
});

describe("getElementRanking", () => {
  it("相手の値は最新のスコアから出し、同じ値は同じ順位にする", async () => {
    const { global } = await getElementRanking("target", null, "34", "scratch");
    expect(global.map((r) => [r.rank, r.totalBpi])).toEqual([[1, 30], [2, 25], [3, 20], [3, 20], [5, 10]]);
    expect(global.find((r) => r.isTarget)).toMatchObject({ userId: "target", rank: 2 });
  });

  it("非公開のユーザーは名前を出さず、公開設定も返さない", async () => {
    const { global } = await getElementRanking("target", null, "34", "scratch");
    expect(JSON.stringify(global)).not.toContain("hidden");
    expect(global.every((r) => !("isPublic" in r))).toBe(true);
  });

  it("非公開でも、見ている本人の行はそのまま出す", async () => {
    const { global } = await getElementRanking("target", "hidden", "34", "scratch");
    expect(global.at(-1)).toMatchObject({ userId: "hidden", userName: "名前hidden", isSelf: true });
  });

  it("ライバルの一覧は、ライバルと本人・相手だけで順位をつける。ログインしていなければ null", async () => {
    const { rivals } = await getElementRanking("target", "c", "34", "scratch");
    expect(rivals!.map((r) => [r.rank, r.userId])).toEqual([[1, "target"], [2, "b"], [2, "c"]]);
    expect((await getElementRanking("target", null, "34", "scratch")).rivals).toBeNull();
  });

  it("集計のないバージョンは空", async () => {
    h.rows = [];
    expect((await getElementRanking("target", null, "30", "scratch")).global).toEqual([]);
  });
});
