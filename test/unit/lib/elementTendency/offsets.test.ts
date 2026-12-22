import { describe, expect, it } from "vitest";
import { SongBpiOffsetTally } from "@/lib/elementTendency/offsets";

/** 曲 0 だけ、ほかの曲より gap 高い人 */
const player = (skill: number, gap: number, songs = 101) => new Map(Array.from({ length: songs }, (_, i) => [i, skill + (i === 0 ? gap : 0)]));

describe("SongBpiOffsetTally", () => {
  it("実力によらず、本人の平均と比べて高く出た分を曲ごとに平均する", () => {
    const tally = new SongBpiOffsetTally();
    for (let i = 0; i < 400; i++) tally.add(player(i % 2 ? 60 : 0, 10));
    const byId = new Map(tally.results().map((r) => [r.songId, r]));
    // 本人の平均からの差 10 × 100/101 を、400 人 + ずれのない 40 人で平均
    expect(byId.get(0)).toMatchObject({ players: 400, bpiOffset: expect.closeTo((10 * 100) / 101 / 1.1, 5) });
    expect(byId.get(1)!.bpiOffset).toBeCloseTo(-10 / 101 / 1.1, 5);
  });

  it("人数が少ない曲は 0 に寄せる", () => {
    const tally = new SongBpiOffsetTally();
    tally.add(player(20, 10));
    expect(Math.abs(tally.results().find((r) => r.songId === 0)!.bpiOffset)).toBeLessThan(0.3);
  });

  it("スコアの少ない人は数えない", () => {
    const tally = new SongBpiOffsetTally();
    tally.add(player(20, 10, 99));
    expect(tally.results()).toEqual([]);
  });
});
