import type { Hold, Note } from "@bpim/textage";
import { pressedNotes } from "@/utils/songs/pressedNotes";
import { describe, expect, it } from "vitest";
import { guideMarks } from "@/lib/tickets/hitGuide/guideMarks";
import { chartGuidePath, markedNotes, parseChartGuide, type ChartGuide } from "@/utils/songs/chartMarks";

const queryOf = (path: string) => {
  const params = new URL(path, "https://example.com").searchParams;
  return { pattern: params.get("pattern") ?? undefined, side: params.get("side") ?? undefined, mark: params.getAll("mark") };
};

describe("chartGuidePath / parseChartGuide", () => {
  const guide: ChartGuide = {
    pattern: "2361547",
    side: "2P",
    marks: [{ kind: "check", from: 10, to: 12, keys: [1, 4, 7] }, { kind: "hard", from: 52, to: 53, keys: [] }],
  };

  it("URL にして読み戻すと元に戻る", () => {
    expect(chartGuidePath(5, guide)).toBe("/songs/5/chart?pattern=2361547&side=2P&mark=check.10-12.147&mark=hard.52-53.");
    expect(parseChartGuide(queryOf(chartGuidePath(5, guide)))).toEqual(guide);
  });

  it("mark が 1 つなら文字列で来ても読み、読めない指定は捨てる", () => {
    expect(parseChartGuide({ pattern: "2361547", mark: "hard.3-4.26" })?.marks).toEqual([{ kind: "hard", from: 3, to: 4, keys: [2, 6] }]);
    expect(parseChartGuide({ pattern: "2361547", mark: ["x.1-2.1", "check.5-2.1", "check.0-2.1", "check.1-2.89", "<b>"] })?.marks).toEqual([]);
  });

  it("配置がないか、正しくなければ案内を出さない", () => {
    expect(parseChartGuide({ mark: "check.1-2.1" })).toBeNull();
    expect(parseChartGuide({ pattern: "1123456" })).toBeNull();
    expect(parseChartGuide({ pattern: ["2361547", "1234567"] })).toBeNull();
  });
});

describe("markedNotes", () => {
  const notes = [[1, 0, 1], [1, 0, 4], [1, 0, 7], [1, 8, 1], [2, 0, 1], [3, 0, 1]].map(([measure, pos, lane], index) => ({ index, measure: measure!, pos: pos!, lane: lane! }));
  it("範囲の中の、見るべき鍵盤がそろった同時押しだけを選ぶ", () => {
    expect([...markedNotes(notes, [{ kind: "check", from: 1, to: 2, keys: [1, 4, 7] }])]).toEqual([[0, "check"], [1, "check"], [2, "check"]]);
  });
  it("同時押しがなければ、その鍵盤をすべて選ぶ", () => {
    expect([...markedNotes(notes, [{ kind: "hard", from: 2, to: 3, keys: [1, 2] }]).keys()]).toEqual([4, 5]);
  });
});

describe("guideMarks", () => {
  const decisive = [{ measures: [52, 53, 54], pairs: [{ lanes: [1, 4] }] }, { measures: [20, 24], pairs: [] }, { measures: [70], pairs: [] }];
  it("よく効く同時押しを手前の 2 小節から囲み、差の大きい 2 か所を小節順に並べる", () => {
    expect(guideMarks({ chords: [{ measure: 12, lanes: [1, 4, 7] }], landmarks: [], decisive })).toEqual([
      { kind: "check", from: 10, to: 12, keys: [1, 4, 7] },
      { kind: "hard", from: 20, to: 20, keys: [] },
      { kind: "hard", from: 52, to: 53, keys: [1, 4] },
    ]);
  });
  it("隣り合う難所は 4 小節までまとめ、差の大きいほうの鍵盤を残す", () => {
    const at = (measure: number, lanes: number[]) => ({ measures: [measure], pairs: [{ lanes }] });
    expect(guideMarks({ chords: [], landmarks: [], decisive: [at(103, [1, 7]), at(104, [3, 5]), at(78, [1, 2])] })).toEqual([
      { kind: "hard", from: 78, to: 78, keys: [1, 2] },
      { kind: "hard", from: 103, to: 104, keys: [1, 7] },
    ]);
    expect(guideMarks({ chords: [], landmarks: [], decisive: [1, 2, 3, 4, 5].map((n) => at(n, [1, 2])) })).toEqual([{ kind: "hard", from: 1, to: 4, keys: [1, 2] }]);
  });
  it("見分けられる同時押しがなければ、最初に見える鍵盤を使う", () => {
    expect(guideMarks({ chords: [], landmarks: [{ measure: 2, reveals: [{ lane: 5 }, { lane: 2 }] }], decisive: [] })).toEqual([{ kind: "check", from: 1, to: 2, keys: [2, 5] }]);
    expect(guideMarks({ chords: [], landmarks: [], decisive: [] })).toEqual([]);
  });
});

describe("pressedNotes", () => {
  it("鍵盤の CN の終点だけを除く（皿の終点と、終点のない CN は残す）", () => {
    const notes = [1, 2, 3, 4].map((index) => ({ index })) as Note[];
    const holds = [{ lane: 1, tail: 2 }, { lane: 0, tail: 3 }, { lane: 5, tail: null }] as Hold[];
    expect(pressedNotes({ notes, holds }).map((n) => n.index)).toEqual([1, 3, 4]);
  });
});
