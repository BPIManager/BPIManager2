// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import type { TotalBpiShareInput } from "@/types/share/totalBpi";

const mocks = vi.hoisted(() => ({
  render: vi.fn(async (_: unknown) => null),
  played: { "11": 10, "12": 10 } as Record<string, number>,
}));
vi.mock("@/lib/share/totalBpi", () => ({ renderTotalBpiImage: mocks.render }));
vi.mock("@/hooks/stats/useCurrentTotalBpi", () => ({
  useTotalBpiStats: (_u: string, version: string, _a: unknown, { levels }: { levels: string[] }) => ({
    stats: {
      totalBpi: (levels[0] === "11" ? 44.86 : 38.42) - (version === latestVersion ? 0 : 4),
      estimatedRank: 83,
      playedCount: mocks.played[levels[0]],
    },
    isLoading: false,
  }),
}));
vi.mock("@/hooks/stats/useTotalBPIHistory", () => ({
  useTotalBpiHistory: (_u: string, _v: string, { levels }: { levels: string[] }) => {
    const now = levels[0] === "11" ? 44.86 : 38.42;
    return {
      history: mocks.played[levels[0]]
        ? [
            { date: "2026-11-30", totalBpi: now - 3, updatedSongs: [{ title: `旧${levels[0]}[A]`, newBpi: 90 }] },
            { date: "2026-12-20", totalBpi: now - 1, updatedSongs: [] },
            { date: "2026-12-23", totalBpi: now, updatedSongs: [{ title: `新${levels[0]}[A]`, newBpi: 50 }] },
          ]
        : [],
      isLoading: false,
    };
  },
}));
const { useTotalBpiShare, topPeriodsOf } = await import("@/hooks/share/useTotalBpiShare");

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-26T12:00:00+09:00") });
  mocks.played = { "11": 10, "12": 10 };
  mocks.render.mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const run = (period: "version" | "month" | "week", version = latestVersion as string) => {
  const { result } = renderHook(() => useTotalBpiShare({ userId: "u1", version, period, userName: null, theme: "dark-blue" }));
  return { text: result.current.text.split("\n"), input: mocks.render.mock.calls.at(-1)![0] as TotalBpiShareInput };
};

describe("useTotalBpiShare", () => {
  it.each([
    ["month", "先月比+3.00"],
    ["week", "先週比+1.00"],
    ["version", "前作最終比+4.00"],
  ] as const)("%s は、比べた相手を投稿文に書く", (period, versus) => {
    const { text } = run(period);
    expect(text.slice(1, 3)).toEqual([`☆11 44.86 (${versus})`, `☆12 38.42 (${versus})`]);
    expect(text.at(-1)).toMatch(/\/users\/u1$/);
  });

  it("☆11 を先に並べ、期間内に更新した曲だけを載せる", () => {
    const { input } = run("month");
    expect(input.panels.map((p) => [p.tone, p.songs.map((s) => s.title)])).toEqual([
      ["complement", ["新11[A]"]],
      ["base", ["新12[A]"]],
    ]);
  });

  it("記録が無いレベルは、投稿文に書かず、画像では値を出さない", () => {
    mocks.played["11"] = 0;
    const { text, input } = run("month");
    expect(text[1]).toContain("☆12");
    expect(input.panels[0]).toMatchObject({ bpi: null, songs: [], trail: [] });
  });

  it("前の作品では期間を選べず、月初来を出さない", () => {
    expect(topPeriodsOf("33")).toEqual(["version"]);
    expect(run("version", "33").input.panels[0].stats).toHaveLength(2);
  });
});
