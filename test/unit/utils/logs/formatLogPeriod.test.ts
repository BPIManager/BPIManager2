import { describe, expect, it } from "vitest";
import { formatLogPeriod } from "@/utils/logs/formatLogPeriod";

const FORMAT = { day: "YYYY年M月D日", month: "YYYY年M月" };

describe("formatLogPeriod", () => {
  it("日・週・月ごとの表示にする", () => {
    const date = "2026-12-24T12:00:00+09:00";
    expect(formatLogPeriod("daily", date, FORMAT)).toBe("2026年12月24日");
    expect(formatLogPeriod("weekly", date, FORMAT)).toBe("12/21〜12/27");
    expect(formatLogPeriod("monthly", date, FORMAT)).toBe("2026年12月");
  });
});
