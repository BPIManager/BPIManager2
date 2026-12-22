import { describe, it, expect, vi, beforeEach } from "vitest";

const getAllLevelMaster = vi.fn();
const getAnalyzedSongIds = vi.fn();
const replaceForSong = vi.fn();
const upsertFeatures = vi.fn();
const load = vi.fn();

vi.mock("@/lib/db/domains/allSongs", () => ({ allSongsRepo: { getAllLevelMaster: () => getAllLevelMaster() } }));
vi.mock("@/lib/db/domains/chartElements", () => ({
  chartElementsRepo: { getAnalyzedSongIds: () => getAnalyzedSongIds(), replaceForSong: (...a: unknown[]) => replaceForSong(...a) },
}));
vi.mock("@/lib/db/domains/chartFeatures", () => ({ chartFeaturesRepo: { upsert: (...a: unknown[]) => upsertFeatures(...a) } }));
vi.mock("@/lib/cron/chartElements/pages", () => ({ createPageLoader: () => load }));

const { updateChartElements } = await import("@/lib/cron/chartElements");

/** 4 小節、毎小節 8 分の縦連 8 個（BPM 240 で 125ms 間隔） */
const PAGE = `<script type="text/javascript"><!--
title="T";bpm="240";measure=4;gap--;
if(k){notes=32;sp[1]=sp[2]=sp[3]=sp[4]="0202020202020202";}
//--></script>`;
const song = (o: object) => ({ songId: 1, title: "T", notes: 32, difficulty: "ANOTHER", difficultyLevel: 11, bpm: "150", textage: "1/t.html?1AB00", ...o });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "log").mockImplementation(() => {});
  getAnalyzedSongIds.mockResolvedValue(new Set());
  load.mockResolvedValue({ html: PAGE });
});

describe("updateChartElements", () => {
  it("譜面を解析して保存する", async () => {
    getAllLevelMaster.mockResolvedValue([song({})]);
    expect(await updateChartElements()).toEqual({ analyzed: 1, skipped: [] });
    expect(load).toHaveBeenCalledWith("1/t.html");
    const [songId, summary] = replaceForSong.mock.calls[0]!;
    expect(songId).toBe(1);
    expect(summary.find((s: { element: string }) => s.element === "jack").strength).toBeGreaterThan(0);
    expect(upsertFeatures).toHaveBeenCalledWith(1, { scratchRun: 0, scratchRunFast: 0, densityTop: expect.any(Number), densityMid: 8 }, expect.any(Number));
  });

  it("解析済みの譜面と、☆10〜12 以外は読まない", async () => {
    getAnalyzedSongIds.mockResolvedValue(new Set([1]));
    getAllLevelMaster.mockResolvedValue([song({}), song({ songId: 2, difficultyLevel: 9 })]);
    expect(await updateChartElements()).toEqual({ analyzed: 0, skipped: [] });
    expect(load).not.toHaveBeenCalled();
  });

  it("解析できない譜面は理由を残して、残りを続ける", async () => {
    getAllLevelMaster.mockResolvedValue([
      song({ songId: 1, textage: "" }),
      song({ songId: 2, notes: 33 }),
      song({ songId: 3, textage: "1/none.html?1AB00" }),
      song({ songId: 4, textage: "1/broken.html?1AB00" }),
      song({ songId: 5 }),
    ]);
    load.mockImplementation(async (page: string) => (page === "1/none.html" ? { reason: "譜面ページを取れない（HTTP 404）" } : { html: page === "1/broken.html" ? "<html></html>" : PAGE }));
    const result = await updateChartElements();
    expect(result.analyzed).toBe(1);
    expect(result.skipped.map((s) => s.songId)).toEqual([1, 2, 3, 4]);
    expect(result.skipped[1]!.reason).toContain("ノーツ数が違う");
    expect(replaceForSong).toHaveBeenCalledTimes(1);
  });
});
