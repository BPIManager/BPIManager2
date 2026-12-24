import { describe, expect, it } from "vitest";
import { groupLogs, sectionTotals } from "@/utils/logs/groupLogs";
import type { UpdateLog } from "@/types/logs/batches";

const log = (
  createdAt: string,
  totalBpi: number,
  diff: number,
  songCount: number,
  top: [string, number][] = [],
): UpdateLog => ({
  id: 1,
  batchId: createdAt,
  version: "34",
  createdAt,
  totalBpi,
  diff,
  songCount,
  topScores: top.map(([title, bpi]) => ({ title, bpi, clearState: "CLEAR" })),
});

const LOGS = [
  log("2026-12-02T12:00:00+09:00", 12, 1, 5, [
    ["A", 40],
    ["B", 30],
  ]),
  log("2026-12-02T01:00:00+09:00", 11, 0.5, 3, [
    ["A", 35],
    ["C", 50],
  ]),
  log("2026-11-30T12:00:00+09:00", 10.5, 2, 7, [["D", 60]]),
];

describe("groupLogs", () => {
  it("日ごとに曲数と伸びを足し、総合BPIはその日の最後の値にする", () => {
    const [day, prev] = groupLogs(LOGS, "day");
    expect(day).toMatchObject({
      key: "2026-12-02",
      section: "2026-12",
      songCount: 8,
      bpiDelta: 1.5,
      totalBpi: 12,
    });
    expect(day.logs).toHaveLength(2);
    expect(groupLogs(LOGS, "week")[0].dayCount).toBe(2);
    expect(prev.section).toBe("2026-11");
  });
  it("同じ曲は高い方だけを残し、BPIの高い順に並べる", () => {
    expect(
      groupLogs(LOGS, "day")[0].topScores.map((s) => [s.title, s.bpi]),
    ).toEqual([
      ["C", 50],
      ["A", 40],
      ["B", 30],
    ]);
  });
  it("週は月曜から、月は年でまとめる", () => {
    expect(groupLogs(LOGS, "week").map((g) => g.key)).toEqual(["2026-11-30"]);
    expect(groupLogs(LOGS, "month").map((g) => [g.key, g.section])).toEqual([
      ["2026-12", "2026"],
      ["2026-11", "2026"],
    ]);
  });
});

it("sectionTotals は見出しごとに合計する", () => {
  const totals = sectionTotals(groupLogs(LOGS, "day"));
  expect(totals.get("2026-12")).toMatchObject({
    bpiDelta: 1.5,
    totalBpi: 12,
    maxDelta: 1.5,
  });
  expect(totals.get("2026-11")).toMatchObject({
    bpiDelta: 2,
    totalBpi: 10.5,
  });
});
