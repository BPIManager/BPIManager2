import { describe, expect, it, vi } from "vitest";

const song = {
  songId: 1, title: "T", difficulty: "ANOTHER", difficultyLevel: 10, notes: 1000,
  kaidenAvg: 1600, wrScore: 1950, coef: 1.2, mu: 0.4, sigma: 0.3, residualVar: 0.04,
};

vi.mock("@/lib/cache/songDefs", () => ({
  getSongWithDefCached: async (title: string) => (title === "T" ? song : title === "noAnchor" ? { ...song, kaidenAvg: null } : null),
  getSongWithDefByInfinitasTitle: async (title: string) => (title === "T-inf" ? song : null),
}));
vi.mock("@/lib/cache/arenaAverages", () => ({ getArenaAverages: vi.fn() }));
vi.mock("@/lib/db/domains/scores/activity", () => ({ scoreActivityRepo: { getSongBpimRank: vi.fn() } }));

import { handleBpiCalc } from "@/lib/subhandlers/site/bpiCalc";

const call = (query: Record<string, string>, extended: boolean) =>
  handleBpiCalc({ query: { title: "T", difficulty: "ANOTHER", exScore: "1700", ...query } } as never, { extended });
const body = async (query: Record<string, string>, extended = true) => {
  const r = await call(query, extended);
  if (!r.ok) throw new Error(r.message);
  return r.body as { bpi: number; models?: { v1: number | null; v2: number }; rank: { estimatedRank: number | null }; warnings?: unknown[]; song: object; metadata: object };
};

describe("API v1 の /bpi/calc は変わらない", () => {
  it.each(["v1", "both", "unknown"])("model=%s を無視する", async (model) => {
    expect(await body({ model }, false)).toEqual(await body({}, false));
  });

  it("応答の項目が増えていない", async () => {
    const b = await body({}, false);
    expect(Object.keys(b)).toEqual(["song", "bpi", "rank", "metadata"]);
    expect(Object.keys(b.metadata)).toEqual(["version", "arenaAverages"]);
  });

  it("INFINITAS 表記の曲名は 404 のまま", async () => {
    expect(await call({ title: "T-inf" }, false)).toMatchObject({ ok: false, status: 404 });
  });
});

describe("API v2 の /bpi/calc", () => {
  it("model を省略すると、計算結果は v1 の API と同じ", async () => {
    expect(await body({})).toMatchObject(await body({}, false));
  });

  it("both は両方を返し、bpi は V2 の値", async () => {
    const b = await body({ model: "both" });
    expect(b.models!.v1).not.toBe(b.models!.v2);
    expect(b.bpi).toBe(b.models!.v2);
  });

  it("v1 は旧モデルの値で、順位は推定しない", async () => {
    const b = await body({ model: "v1" });
    expect(b.bpi).toBe((await body({ model: "both" })).models!.v1);
    expect(b.rank.estimatedRank).toBeNull();
  });

  it("皆伝平均が無い曲の V1 は null", async () => {
    expect((await body({ title: "noAnchor", model: "both" })).models!.v1).toBeNull();
  });

  it("INFINITAS 表記の曲名を直したら警告を付ける", async () => {
    const b = await body({ title: "T-inf" });
    expect(b.song).toMatchObject({ title: "T" });
    expect(b.warnings).toEqual([expect.objectContaining({ code: "TITLE_CORRECTED", requestedTitle: "T-inf", resolvedTitle: "T" })]);
    expect((await body({})).warnings).toBeUndefined();
  });

  it("対応表に無い曲は 404、不正な model は 400", async () => {
    expect(await call({ title: "unknown" }, true)).toMatchObject({ status: 404 });
    expect(await call({ model: "v3" }, true)).toMatchObject({ status: 400, message: "Invalid parameters", details: { in: "query", issues: [{ path: ["model"] }] } });
  });
});
