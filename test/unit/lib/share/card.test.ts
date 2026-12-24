import { describe, expect, it } from "vitest";
import { diffCells, rankCells, type Palette } from "@/lib/share/card/_shared";
import type { ShareCardLabels, ShareCardSong } from "@/types/share/card";

const c = {
  text: "text",
  muted: "muted",
  success: "success",
  danger: "danger",
} as Palette;
const labels = { current: "今作", best: "歴代" } as ShareCardLabels;
const song = (over: Partial<ShareCardSong>) =>
  ({
    exScore: 2700,
    maxScore: 3000,
    exDiff: 27,
    bestDiff: -9,
    ...over,
  }) as ShareCardSong;

describe("rankCells", () => {
  it("スコアレートと、ランクの超過分・残りを出す", () => {
    const texts = (exScore: number) =>
      rankCells(song({ exScore }), c).map(([p]) => p.text);
    expect(texts(2700)).toEqual(["90.00%", "AAA+33", "MAX-300"]);
    expect(texts(2400)).toEqual(["80.00%", "AA+66", "AAA-267"]);
  });
});

describe("diffCells", () => {
  const read = (over: Partial<ShareCardSong>) =>
    diffCells(song(over), labels, c).map((cell) =>
      cell.map((p) => `${p.text}:${p.color}`),
    );
  it("今作と歴代の差を、上がったか下がったかの色で並べる", () => {
    expect(read({})).toEqual([
      ["今作:muted", "+27:success"],
      ["歴代:muted", "-9:danger"],
    ]);
  });
  it("比べる記録が無い列は空にする", () => {
    expect(read({ exDiff: null })).toEqual([[], ["歴代:muted", "-9:danger"]]);
    expect(read({ exDiff: null, bestDiff: null })).toEqual([[], []]);
  });
});
