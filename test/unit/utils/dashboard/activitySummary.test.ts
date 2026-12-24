import { describe, expect, it } from "vitest";
import { summarizeActivity } from "@/utils/dashboard/activitySummary";

const on = (...days: [string, number][]) =>
  days.map(([date, count]) => ({ date: `${date}T00:00:00+09:00`, count }));

describe("summarizeActivity", () => {
  it("直近30日だけを数え、連続日数は途切れるまで数える", () => {
    const data = on(
      ["2026-12-24", 3],
      ["2026-12-23", 2],
      ["2026-12-21", 4],
      ["2026-11-25", 1],
      ["2026-11-24", 9],
    );
    expect(summarizeActivity(data, "2026-12-24")).toEqual({
      count: 10,
      totalDays: 5,
      streak: 2,
    });
  });
  it("今日まだ更新していなければ昨日までの連続を出す", () => {
    const data = on(["2026-12-23", 2], ["2026-12-22", 1]);
    expect(summarizeActivity(data, "2026-12-24").streak).toBe(2);
  });
  it("更新が無ければすべて 0", () => {
    expect(summarizeActivity([], "2026-12-24")).toEqual({
      count: 0,
      totalDays: 0,
      streak: 0,
    });
  });
});
