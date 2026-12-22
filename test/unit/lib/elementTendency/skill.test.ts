import { describe, expect, it } from "vitest";
import { fitSkill, predictScore, solve, standardize, type SkillSong } from "@/lib/elementTendency/skill";

const song = (songId: number, notes = 1500): SkillSong => ({ songId, notes, mu: -6, sigma: 0.4, residualVar: 0.01 });

/** 実力 z のプレイヤーがちょうど見込みどおりに出すスコア */
const scoreAt = (s: SkillSong, z: number) => s.notes * 2 - Math.exp(-(s.mu + s.sigma * z));

describe("standardize", () => {
  it("列ごとに平均 0・標準偏差 1 にする。全部同じ値の列は 0 にする", () => {
    const r = standardize(new Map([[1, [0, 5]], [2, [10, 5]]]));
    expect(r.get(1)).toEqual([-1, 0]);
    expect(r.get(2)).toEqual([1, 0]);
  });

  it("値のない所は平均とみなし、1 つも値のない列は 0 にする", () => {
    const r = standardize(new Map([[1, [0, null]], [2, [10, null]], [3, [null, null]]]));
    expect([...r.values()]).toEqual([[-1, 0], [1, 0], [0, 0]]);
  });
});

describe("solve", () => {
  it("連立方程式を解く（対角が 0 でも入れ替えて解ける）", () => {
    expect(solve([[2, 1], [1, 3]], [5, 10])).toEqual([1, 3]);
    expect(solve([[0, 1], [1, 0]], [2, 3])).toEqual([3, 2]);
  });
});

describe("fitSkill / predictScore", () => {
  const songs = new Map(Array.from({ length: 60 }, (_, i) => [i, song(i)] as const));
  // 半分の曲だけが持つ特徴
  const features = standardize(new Map([...songs.keys()].map((id) => [id, [id % 2]])));

  it("スコアから実力を推定し、同じ実力の予想スコアを返す", () => {
    const obs = [...songs.values()].map((s) => ({ songId: s.songId, exScore: scoreAt(s, 1.5), weight: 1 }));
    const model = fitSkill(obs, songs, features)!;
    expect(model.theta[0]).toBeCloseTo(1.5, 1);
    expect(predictScore(model, songs.get(0)!, features.get(0)!).exScore).toBeCloseTo(scoreAt(song(0), 1.5), -1);
  });

  it("ある特徴の曲だけ高いと、その特徴の曲の予想が上がる", () => {
    const obs = [...songs.values()].map((s) => ({ songId: s.songId, exScore: scoreAt(s, s.songId % 2 ? 1.6 : 1.4), weight: 1 }));
    const model = fitSkill(obs, songs, features)!;
    const at = (id: number) => predictScore(model, songs.get(id)!, features.get(id)!).exScore;
    expect(at(1)).toBeGreaterThan(at(0));
  });

  it("途中でやめたスコアは推定に使わない。使えるスコアがなければ null", () => {
    expect(fitSkill([{ songId: 0, exScore: 1000, weight: 1 }], songs, features)).toBeNull();
    expect(fitSkill([], songs, features)).toBeNull();
  });

  it("幅は予想をはさみ、理論値を超えない", () => {
    const obs = [...songs.values()].map((s) => ({ songId: s.songId, exScore: scoreAt(s, 4), weight: 1 }));
    const model = fitSkill(obs, songs, features)!;
    const s = songs.get(0)!;
    const p = predictScore(model, s, features.get(0)!);
    expect(p.low).toBeLessThan(p.exScore);
    expect(p.high).toBeGreaterThan(p.exScore);
    expect(p.high).toBeLessThanOrEqual(3000);
    expect(p.top).toBeGreaterThanOrEqual(p.high);
    expect(p.top).toBeLessThanOrEqual(3000);
  });
});
