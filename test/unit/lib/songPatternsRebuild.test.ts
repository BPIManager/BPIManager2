import { describe, it, expect, vi, beforeEach } from "vitest";

const repo = vi.hoisted(() => ({
  createNext: vi.fn(),
  insertNext: vi.fn(),
  countNext: vi.fn(),
  swapNext: vi.fn(),
}));
const listTextageCharts = vi.hoisted(() => vi.fn());
const rankChartPatterns = vi.hoisted(() => vi.fn());

const upsertTraits = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/domains/songPatterns/rebuild", () => ({ songPatternsRebuildRepo: repo }));
vi.mock("@/lib/db/domains/songPatternTraits", () => ({ songPatternTraitsRepo: { upsert: upsertTraits } }));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { listTextageCharts } }));
vi.mock("@/lib/tickets/songPatterns", () => ({ rankChartPatterns }));

import { rebuildSongPatterns } from "@/lib/cron/songPatterns/rebuild";

const chart = (songId: number, textage = `12/s${songId}.html?1AC00`) => ({
  songId,
  title: `song${songId}`,
  difficulty: "ANOTHER",
  difficultyLevel: 12,
  notes: 1000,
  textage,
});
const rows = (songId: number) => Array.from({ length: 5040 }, (_, i) => ({ songId, pattern: String(i) }));

describe("rebuildSongPatterns", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    listTextageCharts.mockResolvedValue([chart(1), chart(2)]);
    rankChartPatterns.mockImplementation((_html: string, s: { songId: number }) => ({ ok: true, rows: rows(s.songId), gachiRatio: s.songId / 10 }));
    repo.countNext.mockResolvedValue({ songs: 2, rows: 2 * 5040 });
  });

  it("textage のパスは ? より前だけを読み、全譜面を入れ終えてから入れ替えること", async () => {
    const loadPage = vi.fn().mockResolvedValue("<html>");
    const result = await rebuildSongPatterns({ levels: [12], loadPage });

    expect(listTextageCharts).toHaveBeenCalledWith([12]);
    expect(upsertTraits).toHaveBeenCalledWith(1, 0.1);
    expect(upsertTraits).toHaveBeenCalledWith(2, 0.2);
    expect(loadPage.mock.calls).toEqual([["12/s1.html"], ["12/s2.html"]]);
    expect(repo.createNext).toHaveBeenCalledTimes(1);
    expect(repo.insertNext).toHaveBeenCalledTimes(2);
    expect(repo.swapNext).toHaveBeenCalledTimes(1);
    expect(repo.insertNext.mock.invocationCallOrder[1]).toBeLessThan(repo.swapNext.mock.invocationCallOrder[0]!);
    expect(result).toEqual({ charts: 2, ranked: 2, skipped: [], swapped: true });
  });

  it("dry run では表を作らず、書き込まず、入れ替えないこと", async () => {
    const result = await rebuildSongPatterns({ levels: [12], dryRun: true, loadPage: async () => "<html>" });
    expect(repo.createNext).not.toHaveBeenCalled();
    expect(repo.insertNext).not.toHaveBeenCalled();
    expect(repo.swapNext).not.toHaveBeenCalled();
    expect(result).toMatchObject({ ranked: 2, swapped: false });
  });

  it("作れない譜面があれば、ほかの譜面は入れるが入れ替えないこと", async () => {
    rankChartPatterns.mockImplementation((_html: string, s: { songId: number }) =>
      s.songId === 2 ? { ok: false, reason: "notes 1 (textage) != 1000 (songs)" } : { ok: true, rows: rows(s.songId) },
    );
    const result = await rebuildSongPatterns({ levels: [12], loadPage: async () => "<html>" });
    expect(repo.insertNext).toHaveBeenCalledTimes(1);
    expect(repo.swapNext).not.toHaveBeenCalled();
    expect(result.skipped).toEqual([
      { songId: 2, title: "song2", difficulty: "ANOTHER", reason: "notes 1 (textage) != 1000 (songs)" },
    ]);
    expect(result.swapped).toBe(false);
  });

  it("ページを取れなかった譜面も、理由を付けて作れない譜面にすること。allowSkipped なら入れ替えること", async () => {
    repo.countNext.mockResolvedValue({ songs: 1, rows: 5040 });
    const loadPage = vi.fn(async (path: string) => {
      if (path === "12/s2.html") throw new Error("textage 503 12/s2.html");
      return "<html>";
    });
    const result = await rebuildSongPatterns({ levels: [12], allowSkipped: true, loadPage });
    expect(result.skipped.map((s) => s.reason)).toEqual(["textage 503 12/s2.html"]);
    expect(repo.swapNext).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ ranked: 1, swapped: true });
  });

  it("新しい表の行数が合わなければ、入れ替えずに止まること", async () => {
    repo.countNext.mockResolvedValue({ songs: 2, rows: 2 * 5040 - 1 });
    await expect(rebuildSongPatterns({ levels: [12], loadPage: async () => "<html>" })).rejects.toThrow(
      "songPatterns_next has 2 charts / 10079 rows, expected 2 / 10080",
    );
    expect(repo.swapNext).not.toHaveBeenCalled();
  });
});
