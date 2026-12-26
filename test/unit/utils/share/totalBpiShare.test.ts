import { describe, expect, it } from "vitest";
import dayjs from "@/lib/dayjs";
import { dayBefore, periodStart, signedBpi, topSongs } from "@/utils/share/totalBpiShare";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";

const day = (date: string, songs: [string, number][]) =>
  ({ date, updatedSongs: songs.map(([title, newBpi]) => ({ title, newBpi })) }) as BpiHistoryItem;
const history = [
  day("2026-11-30", [["A[A]", 90], ["B[H]", 40]]),
  day("2026-12-01", [["B[H]", 45], ["C[L]", 60]]),
  day("2026-12-26", [["C[L]", 62], ["D[A]", 10], ["E[A]", -15]]),
];

describe("topSongs", () => {
  it("今作は全部から、同じ譜面は最後の値で高い順に選ぶ", () => {
    expect(topSongs(history, null)).toEqual([
      { title: "A[A]", bpi: 90 },
      { title: "C[L]", bpi: 62 },
      { title: "B[H]", bpi: 45 },
    ]);
  });
  it("期間の最初の日を含み、それより前の更新は数えない", () => {
    expect(topSongs(history, "2026-12-01").map((s) => s.title)).toEqual(["C[L]", "B[H]", "D[A]"]);
    expect(topSongs(history, "2026-12-27")).toEqual([]);
  });
});

describe("periodStart", () => {
  it("週は月曜から、月は1日から", () => {
    const now = dayjs.tz("2026-12-27 23:00"); // 日曜
    expect(periodStart("week", now)).toBe("2026-12-21");
    expect(periodStart("month", now)).toBe("2026-12-01");
    expect(periodStart("version", now)).toBeNull();
  });
  it("比べる日は前の日", () => expect(dayBefore("2027-01-01")).toBe("2026-12-31"));
});

it("伸びには符号を付ける", () => {
  expect([1, 0, -0.5].map(signedBpi)).toEqual(["+1.00", "0.00", "-0.50"]);
});
