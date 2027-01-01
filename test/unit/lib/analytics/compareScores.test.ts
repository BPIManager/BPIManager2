import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ArenaAverageRow } from "@/utils/analytics/targetScores";

const m = vi.hoisted(() => ({
  getScoresWithDetails: vi.fn(),
  searchUsers: vi.fn(),
  findPlayersByDjName: vi.fn(),
  readArenaAverages: vi.fn(),
  access: vi.fn(),
  getScoreSpreads: vi.fn(),
  getElementProfiles: vi.fn(),
  getOffsets: vi.fn(),
}));
vi.mock("@/lib/db/domains/scores/detail", () => ({ scoreDetailRepo: { getScoresWithDetails: m.getScoresWithDetails } }));
vi.mock("@/lib/db/domains/scores/timeline", () => ({ timelineRepo: {} }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getUserName: async () => "friend" } }));
vi.mock("@/lib/db/aggregates/rivalScores/aggregate", () => ({ rivalAggregateRepo: {} }));
vi.mock("@/lib/db/aggregates/userProfiles/discovery", () => ({ userDiscoveryRepo: { searchUsers: m.searchUsers } }));
vi.mock("@/lib/subhandlers/topRankers/areaScores", () => ({
  getTopRankerAreaScores: async () => [{ songId: 1, topExScore: 1900, topBpi: 90 }],
}));
vi.mock("@/lib/db/domains/songPatterns", () => ({ songPatternsRepo: { getScoreSpreads: m.getScoreSpreads } }));
vi.mock("@/lib/songElements/profiles", async (original) => ({ ...(await original<object>()), getElementProfiles: m.getElementProfiles }));
vi.mock("@/lib/db/domains/songBpiOffsets", () => ({ songBpiOffsetsRepo: { getAll: m.getOffsets } }));
vi.mock("@/lib/db/domains/allSongs", () => ({ allSongsRepo: {} }));
vi.mock("@/lib/db/domains/chartElements", () => ({ chartElementsRepo: {} }));
vi.mock("@/lib/arena/djNames", () => ({ findPlayersByDjName: m.findPlayersByDjName }));
vi.mock("@/lib/arena/averages", () => ({ readArenaAverages: m.readArenaAverages }));
vi.mock("@/lib/mcp/auth", () => ({ checkSelfOrPublicAccess: m.access }));

const { compareScores } = await import("@/lib/mcp/tools/compareScores");
const { compareScoresSchema } = await import("@/lib/mcp/schemas");
const { decodeTarget } = await import("@/hooks/analytics/targetCodec");
const { arenaTargetScores } = await import("@/utils/analytics/targetScores");

const row = (songId: number, exScore: number | null, bpi: number | null, over = {}) => ({
  songId, title: `s${songId}`, difficulty: "ANOTHER", difficultyLevel: 12, notes: 1000, bpm: "150",
  releasedVersion: 30, exScore, bpi, clearState: null, missCount: null, scoreAt: null, wrScore: null, kaidenAvg: null, coef: null,
  ...over,
});
const average = (songId: number, rank: string, avgExScore: number, avgBpi: number): ArenaAverageRow => ({
  title: `s${songId}`, difficulty: "ANOTHER", notes: 1000, maxScore: 2000,
  averages: { [rank]: { avgExScore, rate: 0, count: 10, avgBpi } },
});

const run = async (input: object) => {
  const { content } = await compareScores("me", compareScoresSchema.parse({ version: "34", ...input }));
  return { notice: content[0]!.text, body: content[1] ? JSON.parse(content[1].text) : null };
};
const ids = (body: { songs: { songId: number }[] }) => body.songs.map((s) => s.songId);

/** ユーザーごとのスコア */
let scores: Record<string, object[]>;

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset());
  scores = { me: [row(1, 1800, 50), row(2, 1700, 30), row(3, 1600, 10), row(4, 1500, 0), row(5, 1400, 5)] };
  m.getScoresWithDetails.mockImplementation(async (id: string) => scores[id] ?? []);
  m.searchUsers.mockResolvedValue([]);
  m.access.mockResolvedValue({ allowed: true });
  m.getScoreSpreads.mockResolvedValue([]);
  m.getElementProfiles.mockResolvedValue(new Map());
  m.getOffsets.mockResolvedValue(new Map());
  m.readArenaAverages.mockImplementation(async (_v: string, level: number) =>
    level === 12 ? [average(1, "A2", 1750.4, 20), average(2, "A2", 1600, 25), average(3, "A2", 1650, 15), average(4, "A2", 1400, -5)] : [],
  );
});

describe("compare_scores", () => {
  it("本人のスコアと、アリーナ平均での代用を混ぜて、一番手強い相手との差で並べる", async () => {
    m.findPlayersByDjName.mockImplementation(async (name: string) => [
      { iidxId: name === "AAA" ? "11111111" : "22222222", arenaClass: "A2" },
    ]);
    m.searchUsers.mockImplementation(async ({ iidxIds }: { iidxIds: string[] }) =>
      iidxIds[0] === "11111111" ? [{ userId: "u1", userName: "user1" }] : [],
    );
    // 4 は未プレイ、5 は平均がない
    scores.u1 = [row(1, 1790, 45), row(2, 1600, 10), row(3, 1500, 0), row(4, 0, -15), row(5, 1000, -15)];
    const { notice, body } = await run({ targets: [{ kind: "djName", value: "AAA" }, { kind: "djName", value: "BBB" }] });

    expect(ids(body)).toEqual([1, 2, 3]);
    expect(body.songs[0].vs).toEqual([
      { exScore: 1790, bpi: 45, exDiff: 10, bpiDiff: 5 },
      { exScore: 1750, bpi: 20, exDiff: 50, bpiDiff: 30 },
    ]);
    expect(body.targets).toEqual([
      { label: "AAA（BPIM2: user1）", estimated: false, comparable: 4, wins: 3 },
      { label: "BBB（アリーナA2の平均で代用）", estimated: true, comparable: 4, wins: 2 },
    ]);
    expect(notice).toContain("全員に勝っている譜面: 2件");
    expect(notice).toContain("代用");

    const url = new URL(body.url);
    expect(url.pathname).toBe("/analytics");
    expect(url.searchParams.getAll("target").map(decodeTarget)).toEqual([
      { kind: "rival", param: "u1", version: "34", label: "user1" },
      { kind: "arena", param: "A2", version: "34", label: "BBB（アリーナA2の平均で代用）" },
    ]);
  });

  it("order と metric で並びを変えられる", async () => {
    const targets = [{ kind: "arena", value: "a2" }];
    expect(ids((await run({ targets, order: "winning", metric: "ex" })).body)).toEqual([2, 4, 1, 3]);
    expect(ids((await run({ targets, order: "losing", metric: "ex" })).body)).toEqual([3, 1, 2, 4]);
    expect(ids((await run({ targets, order: "close", metric: "ex" })).body)).toEqual([1, 3, 2, 4]);
    expect(ids((await run({ targets, limit: 1 })).body)).toEqual([1]);
  });

  it("同じ DJ NAME の人が複数いて決められないときは、比較せずに確かめさせる", async () => {
    m.findPlayersByDjName.mockResolvedValue([
      { iidxId: "11111111", arenaClass: "A1" }, { iidxId: "22222222", arenaClass: "A2" },
    ]);
    m.searchUsers.mockResolvedValue([{ userId: "u1", userName: "user1" }]);
    const { notice, body } = await run({ targets: [{ kind: "djName", value: "AAA" }] });
    expect(body).toBeNull();
    expect(notice).toContain("2人います");
    expect(notice).toContain("userId: u1");
    expect(notice).not.toContain("11111111");
  });

  it("同名でも全員が同じランクで BPIM2 にいなければ、そのランクの平均で代用する", async () => {
    m.findPlayersByDjName.mockResolvedValue([
      { iidxId: "11111111", arenaClass: "A2" }, { iidxId: "22222222", arenaClass: "A2" },
    ]);
    expect((await run({ targets: [{ kind: "djName", value: "AAA" }] })).body.targets[0].estimated).toBe(true);
  });

  it("比べられない相手は理由を伝え、残りの相手だけで比べる", async () => {
    m.findPlayersByDjName.mockResolvedValue([]);
    m.access.mockResolvedValue({ allowed: false, message: "非公開" });
    const { notice, body } = await run({
      targets: [
        { kind: "djName", value: "ZZZ" }, { kind: "user", value: "secret" }, { kind: "arena", value: "B1" },
        { kind: "arena" }, { kind: "top-ranker", value: "東京" },
      ],
    });
    for (const text of ["ZZZ: 公式アリーナのランキングに載っていません", "非公開", "アリーナB1の平均スコアはありません", "value が必要"])
      expect(notice).toContain(text);
    expect(body.targets.map((t: { label: string }) => t.label)).toEqual(["東京の1位"]);
    expect(m.getScoresWithDetails).toHaveBeenCalledTimes(1);
  });

  it("AAA・過去の自分とも比べられる", async () => {
    scores.me = [row(1, 1800, 50)];
    const { body } = await run({ targets: [{ kind: "aaa" }, { kind: "self-version", value: "33" }], metric: "ex" });
    expect(body.songs[0].vs.map((v: { exDiff: number }) => v.exDiff)).toEqual([1800 - 1778, 0]);
  });
});

describe("compare_scores の候補", () => {
  const targets = [{ kind: "user", value: "u1" }, { kind: "user", value: "u2" }];
  const roles = (body: { candidates: { songId: number; role: string }[] }) => body.candidates.map((c) => [c.songId, c.role]);

  it("当たり外れの大きい曲・記録のない相手がいる曲・一部にだけ勝てる曲を、分けて出す", async () => {
    scores.u1 = [row(1, 1500, 10), row(2, 1500, 10), row(3, 1500, 0), row(4, 1600, 5)];
    scores.u2 = [row(1, 1500, 10), row(2, 1500, 10), row(4, 1400, -5), row(5, 1500, 9)];
    m.getScoreSpreads.mockResolvedValue([{ songId: 1, sd: 9.84, bestFixedScore: -8.7 }, { songId: 2, sd: 9, bestFixedScore: 3 }]);
    const { notice, body } = await run({ targets });
    expect(roles(body)).toEqual([[2, "win"], [1, "swingy"], [3, "unknown"], [4, "partial"]]);
    expect(body.candidates[1].luck).toEqual({ level: "swingy", exSd: 9.8, fixedExGain: -8.7 });
    expect(body.candidates[2]).toMatchObject({ luck: null, vs: [{ exDiff: 100 }, null] });
    expect(ids(body)).toEqual([1, 2, 4]);
    expect(notice).toContain("1曲に絞らず");
    expect(m.getScoreSpreads).toHaveBeenCalledWith([1, 2, 3, 4]);
  });

  it("同じ要素の曲に偏らせない", async () => {
    scores.me = [1, 2, 3, 4, 5, 6].map((i) => row(i, 1900 - i, 60 - i));
    scores.u1 = scores.u2 = [1, 2, 3, 4, 5, 6].map((i) => row(i, 1000, 0));
    const main = (element: string) => ({ [element]: { strength: 99, average: 1, share: 0.5, scale: 1, isMain: true } });
    m.getElementProfiles.mockResolvedValue(
      new Map([1, 2, 3, 4, 5, 6].map((i) => [`s${i}___ANOTHER`, main(i <= 4 ? "scratch" : i === 5 ? "jack" : "charge")])),
    );
    const { body } = await run({ targets });
    expect(roles(body).map(([id]) => id)).toEqual([1, 2, 5, 6]);
    expect(body.candidates[0].elements).toEqual([{ name: "皿", mine: null, vs: [null, null] }]);
  });

  it("配置や要素のデータを読めなくても、比較の結果を返す", async () => {
    scores.u1 = scores.u2 = [row(1, 1500, 10)];
    m.getScoreSpreads.mockRejectedValue(new Error("db"));
    m.getElementProfiles.mockRejectedValue(new Error("db"));
    expect((await run({ targets })).body.candidates).toMatchObject([{ songId: 1, role: "win", luck: null, elements: [] }]);
  });

  it("☆12 だけで埋まらないよう、☆11 からも候補を出す", async () => {
    const level = (i: number) => ({ difficultyLevel: i <= 10 ? 12 : 11 });
    const all = Array.from({ length: 13 }, (_, i) => i + 1);
    scores.me = all.map((i) => row(i, 1900 - i, 60 - i, level(i)));
    scores.u1 = scores.u2 = all.map((i) => row(i, 1000, 0, level(i)));
    const { notice, body } = await run({ targets, limit: 5 });
    expect(ids(body)).toEqual([1, 2, 3, 4, 5]);
    expect(body.candidates.filter((c: { level: number }) => c.level === 11).map((c: { songId: number }) => c.songId)).toEqual([11, 12, 13]);
    expect(notice).toContain("☆11は3譜面中3件、☆12は10譜面中10件");
  });

  it("自分と相手の得意な傾向を比べ、有利な順に並べる", async () => {
    // 1〜15 は皿、16〜30 は縦連。自分は皿、相手は縦連が得意
    const all = Array.from({ length: 30 }, (_, i) => i + 1);
    const scratch = (i: number) => i <= 15;
    scores.me = all.map((i) => row(i, 1800, scratch(i) ? 40 : 20));
    scores.u1 = all.map((i) => row(i, 1700, scratch(i) ? 10 : 30));
    const main = (element: string) => ({ [element]: { strength: 99, average: 90, share: 0.5, scale: 1.2, isMain: true } });
    m.getElementProfiles.mockResolvedValue(new Map(all.map((i) => [`s${i}___ANOTHER`, main(scratch(i) ? "scratch" : "jack")])));
    const { notice, body } = await run({ targets: [targets[0], { kind: "arena", value: "A2" }] });
    const { elements } = body.tendencies.find((t: { level: number }) => t.level === 12);
    expect(elements).toEqual([
      { name: "皿", mine: { verdict: "strong", bpiGap: 10 }, vs: [{ verdict: "weak", bpiGap: -10 }, null], edge: 20 },
      { name: "縦連", mine: { verdict: "weak", bpiGap: -10 }, vs: [{ verdict: "strong", bpiGap: 10 }, null], edge: -20 },
    ]);
    expect(body.candidates[0].elements).toEqual([{ name: "皿", mine: "strong", vs: ["weak", null] }]);
    expect(notice).toContain("- friend: ☆12 得意=縦連、苦手=皿");
    expect(notice).not.toContain("アリーナA2の平均:");
  });

  it("winning 以外の並びでは候補を出さない", async () => {
    scores.u1 = scores.u2 = [row(1, 1500, 10)];
    expect((await run({ targets, order: "losing" })).body.candidates).toBeUndefined();
    expect(m.getScoreSpreads).not.toHaveBeenCalled();
  });
});

describe("arenaTargetScores", () => {
  it("同名の別曲が混ざる譜面は、取り違えを避けて外す", () => {
    const songs = [row(1, 1, 1), row(9, 1, 1, { title: "s1" }), row(2, 1, 1)] as never[];
    expect([...arenaTargetScores(songs, [average(1, "A1", 5, 1), average(2, "A1", 6.6, 2)], "A1")]).toEqual([
      [2, { exScore: 7, bpi: 2 }],
    ]);
  });
});
