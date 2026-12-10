import { describe, it, expect } from "vitest";
import {
  countActiveByClass,
  parseCubeUpdateDate,
} from "@/lib/cron/arena/active";
import type { EagateCubePlayer } from "@/lib/cron/arena/eagate";

// ver34 第1回: 2026-12-10 10:00 JST 〜 2027-01-06 23:59 JST
const seasonStart = new Date("2026-12-10T01:00:00.000Z");

describe("parseCubeUpdateDate", () => {
  it("JST の MM/DD HH:mm を開始年の日時として解釈する", () => {
    expect(parseCubeUpdateDate("12/10 10:57", seasonStart)?.toISOString()).toBe(
      "2026-12-10T01:57:00.000Z",
    );
  });

  it("開始月より前の月（年をまたいだ 1 月）は翌年として扱う", () => {
    expect(parseCubeUpdateDate("01/06 23:59", seasonStart)?.toISOString()).toBe(
      "2027-01-06T14:59:00.000Z",
    );
  });

  it("JST の日付が UTC では前日になる時刻も正しく変換する", () => {
    expect(parseCubeUpdateDate("01/01 07:30", seasonStart)?.toISOString()).toBe(
      "2026-12-31T22:30:00.000Z",
    );
  });

  it("形式が違えば null", () => {
    expect(parseCubeUpdateDate("---", seasonStart)).toBeNull();
    expect(parseCubeUpdateDate("2026/12/10 10:57", seasonStart)).toBeNull();
  });
});

describe("countActiveByClass", () => {
  const now = new Date("2026-12-10T02:30:00.000Z"); // 11:30 JST
  const windowStart = new Date("2026-12-10T02:00:00.000Z"); // 11:00 JST
  const p = (id: string, update_date: string): EagateCubePlayer => ({
    id,
    cube: 10,
    update_date,
  });

  it("直近 30 分に更新があった人を SP の A 帯クラス別に数える", () => {
    const sp = new Map([
      ["11111111", "A1"],
      ["22222222", "A3"],
      ["33333333", "A3"],
    ]);
    const cube = [
      p("1111-1111", "12/10 11:29"),
      p("2222-2222", "12/10 11:00"),
      p("3333-3333", "12/10 11:15"),
    ];
    expect(countActiveByClass(cube, sp, seasonStart, windowStart, now)).toEqual({
      A1: 1,
      A3: 2,
    });
  });

  it("窓より前・未来の更新は数えない", () => {
    const sp = new Map([
      ["11111111", "A2"],
      ["22222222", "A2"],
    ]);
    const cube = [p("1111-1111", "12/10 10:59"), p("2222-2222", "12/10 11:31")];
    expect(countActiveByClass(cube, sp, seasonStart, windowStart, now)).toEqual({});
  });

  it("SP クラスランキングに載っていない人（DP のみ等）は数えない", () => {
    const sp = new Map([["11111111", "A4"]]);
    const cube = [p("1111-1111", "12/10 11:10"), p("9999-9999", "12/10 11:10")];
    expect(countActiveByClass(cube, sp, seasonStart, windowStart, now)).toEqual({
      A4: 1,
    });
  });

  it("A 帯以外のクラスは数えない", () => {
    const sp = new Map([
      ["11111111", "B1"],
      ["22222222", "C5"],
      ["33333333", "A5"],
    ]);
    const cube = [
      p("1111-1111", "12/10 11:10"),
      p("2222-2222", "12/10 11:10"),
      p("3333-3333", "12/10 11:10"),
    ];
    expect(countActiveByClass(cube, sp, seasonStart, windowStart, now)).toEqual({
      A5: 1,
    });
  });
});
