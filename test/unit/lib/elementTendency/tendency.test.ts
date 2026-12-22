import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ songs: [] as object[], scores: {} as Record<string, object[]>, profiles: new Map(), ranks: new Map(), offsets: new Map<number, number>(), features: new Map<string, number[]>() }));

vi.mock("@/lib/db/domains/songs/search", () => ({ songSearchRepo: { getSongList: async () => h.songs } }));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { getSongMasterWithDef: async () => h.songs, getTitleDifficultyLevel: async (id: number) => h.songs.find((s) => (s as { songId: number }).songId === id) } }));
vi.mock("@/lib/db/aggregates/stats/latestScores", () => ({ statsLatestScoresRepo: { getLatestScoresWithMusicData: async (_u: string, v: string) => h.scores[v] ?? [] } }));
vi.mock("@/lib/db/domains/userElements", () => ({ userElementsRepo: { countAbove: async () => h.ranks } }));
vi.mock("@/lib/db/domains/songBpiOffsets", () => ({ songBpiOffsetsRepo: { getAll: async () => h.offsets } }));
vi.mock("@/lib/songElements/profiles", async (original) => ({ ...(await original<object>()), getElementProfiles: async () => h.profiles }));
vi.mock("@/lib/songElements/features", () => ({ getChartFeatureRows: async () => h.features }));
vi.mock("@/lib/db/domains/allSongs", () => ({ allSongsRepo: {} }));
vi.mock("@/lib/db/domains/chartElements", () => ({ chartElementsRepo: {} }));

import { getElementTendency, getPredictedScore, mergeObservations } from "@/lib/elementTendency";

const NOTES = 1500;
const scoreAt = (z: number) => Math.round(NOTES * 2 - Math.exp(6 - 0.4 * z));
const main = { strength: 95, average: 50, share: 0.4, scale: 1, isMain: true };

beforeEach(() => {
  h.songs = Array.from({ length: 60 }, (_, i) => ({ songId: i, title: `曲${String(i).padStart(2, "0")}`, difficulty: "ANOTHER", difficultyLevel: i === 59 ? 11 : 12, notes: NOTES, bpm: "150", wrScore: 2950, kaidenAvg: 2500, coef: 1, mu: -6, sigma: 0.4, residualVar: 0.02 }));
  // 0〜19 は皿、20〜39 は縦連、残りは傾向なし
  h.profiles = new Map(Array.from({ length: 60 }, (_, i) => [`曲${String(i).padStart(2, "0")}___ANOTHER`, i < 20 || i === 59 ? { scratch: main } : i < 40 ? { jack: main } : {}]));
  h.ranks = new Map();
  h.offsets = new Map();
  h.features = new Map();
  h.scores = {};
});

const score = (songId: number, z: number) => ({ songId, notes: NOTES, exScore: scoreAt(z), bpi: 10, logId: 1, clearState: "CLEAR", missCount: 3, lastPlayed: "2026-12-01", releasedVersion: 30 });

describe("mergeObservations", () => {
  it("曲ごとに高いほうを使い、前作のスコアは重みを下げる。0 点は使わない", () => {
    const merged = mergeObservations([{ songId: 1, exScore: 100 }, { songId: 2, exScore: 50 }, { songId: 4, exScore: 0 }], [{ songId: 1, exScore: 80 }, { songId: 2, exScore: 70 }, { songId: 3, exScore: 60 }]);
    expect(merged).toEqual([
      { songId: 1, exScore: 100, weight: 1 },
      { songId: 2, exScore: 70, weight: 0.5 },
      { songId: 3, exScore: 60, weight: 0.5 },
    ]);
  });
});

describe("getPredictedScore", () => {
  it("1 曲の予想を返す", async () => {
    h.scores["34"] = Array.from({ length: 50 }, (_, i) => score(i + 5, 2));
    const { predicted, needsMoreScores } = await getPredictedScore("u", "34", 0);
    expect(Math.abs(predicted!.exScore - scoreAt(2))).toBeLessThan(40);
    expect(needsMoreScores).toBe(false);
  });

  it("☆11 は ☆11 のスコアから予想し、☆10 は予想しない", async () => {
    h.songs = h.songs.map((s) => ({ ...s, difficultyLevel: 11 }));
    h.scores["34"] = Array.from({ length: 50 }, (_, i) => score(i + 5, 2));
    expect((await getPredictedScore("u", "34", 0)).predicted).not.toBeNull();
    h.songs = h.songs.map((s) => ({ ...s, difficultyLevel: 10 }));
    expect(await getPredictedScore("u", "34", 0)).toEqual({ predicted: null, needsMoreScores: false });
  });

  it("要素が同じでも、連皿の多い曲だけ低い人には、連皿の多い曲を低く予想する。量のない曲は平均とみなす", async () => {
    // 40〜58 は要素のない曲。奇数だけ連皿が多い
    h.features = new Map(Array.from({ length: 58 }, (_, i) => [`曲${String(i).padStart(2, "0")}___ANOTHER`, [i % 2, 0, 10, 10]]));
    h.scores["34"] = Array.from({ length: 50 }, (_, i) => score(i, i % 2 ? 1 : 3));
    const at = async (id: number) => (await getPredictedScore("u", "34", id)).predicted!.exScore;
    const [few, many, unknown] = [await at(56), await at(57), await at(58)];
    expect(few).toBeGreaterThan(unknown);
    expect(unknown).toBeGreaterThan(many);
  });

  it("スコアが少ないと予想しない", async () => {
    h.scores["34"] = [score(0, 2)];
    expect(await getPredictedScore("u", "34", 0)).toEqual({ predicted: null, needsMoreScores: true });
  });
});

describe("getElementTendency", () => {
  const find = (r: Awaited<ReturnType<typeof getElementTendency>>, e: string) => r.elements.find((x) => x.element === e)!;

  it("皿だけ高いと、皿は得意、縦連は苦手になる", async () => {
    h.scores["34"] = Array.from({ length: 59 }, (_, i) => score(i, i < 20 ? 2.6 : 1.8));
    h.ranks = new Map([["scratch", { above: 4, others: 99 }]]);
    const r = await getElementTendency("u", "34");
    expect(find(r, "scratch")).toMatchObject({ verdict: "strong", songCount: 20, playedCount: 20, rank: 5, total: 100 });
    expect(find(r, "scratch").bpiGap).toBeGreaterThan(0);
    expect(find(r, "jack").verdict).toBe("weak");
    expect(find(r, "scratch").totalBpi).toBeGreaterThan(find(r, "jack").totalBpi);
    expect(find(r, "charge")).toMatchObject({ verdict: null, bpiGap: null, songCount: 0 });
    expect(r.songs).toBeUndefined();
  });

  it("だれでも皿の曲の BPI が高く出るなら、皿だけ高くても得意にしない", async () => {
    h.scores["34"] = Array.from({ length: 59 }, (_, i) => score(i, i < 20 ? 2.6 : 1.8));
    const before = find(await getElementTendency("u", "34"), "scratch").bpiGap!;
    const own = before / (1 - 20 / 59);
    h.offsets = new Map(Array.from({ length: 20 }, (_, i) => [i, own]));
    const r = await getElementTendency("u", "34");
    expect(find(r, "scratch").verdict).not.toBe("strong");
    expect(find(r, "scratch").bpiGap).toBeCloseTo(0);
    expect(find(r, "jack").verdict).not.toBe("weak");
  });

  it("要素を指定すると、☆12 のその要素の曲と予想スコアを返す", async () => {
    h.scores["34"] = Array.from({ length: 50 }, (_, i) => score(i + 5, 2));
    const r = await getElementTendency("u", "34", "scratch");
    expect(r.songs).toHaveLength(20);
    const [unplayed, played] = [r.songs!.find((s) => s.songId === 0)!, r.songs!.find((s) => s.songId === 10)!];
    expect(unplayed.contribution.value).toBeNull();
    expect(played.contribution.value).toBeGreaterThan(0);
    expect(r.songs!.reduce((sum, s) => sum + s.contribution.ratio, 0)).toBeCloseTo(1);
    expect(unplayed).toMatchObject({ exScore: null, bpi: null, logId: null });
    expect(Math.abs(unplayed.predicted!.exScore - scoreAt(2))).toBeLessThan(40);
    expect(played).toMatchObject({ exScore: scoreAt(2), clearState: "CLEAR", scoreAt: "2026-12-01" });
  });

  it("スコアが少ないと予想も得意・苦手も出さない", async () => {
    h.scores["34"] = [score(0, 2)];
    const r = await getElementTendency("u", "34", "scratch");
    expect(r.songs!.every((s) => s.predicted === null)).toBe(true);
    expect(find(r, "scratch")).toMatchObject({ verdict: null, bpiGap: null });
  });

  it("そのバージョンのスコアがなければ、前作のスコアがあっても順位と差を出さない", async () => {
    h.ranks = new Map([["scratch", { above: 4, others: 99 }]]);
    h.scores["33"] = Array.from({ length: 50 }, (_, i) => score(i, 2));
    const r = await getElementTendency("u", "34", "scratch");
    expect(find(r, "scratch")).toMatchObject({ rank: null, bpiGap: null });
    expect(r.songs!.every((s) => s.predicted !== null)).toBe(true);
  });
});
