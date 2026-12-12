import { describe, it, expect, vi, beforeEach } from "vitest";

const getSongByIdMock = vi.fn();
const getElementsMock = vi.fn();
const findPracticeSongsMock = vi.fn();
const getElementTendencyMock = vi.fn();

vi.mock("@/lib/db/domains/songs/master", () => ({
  songMasterRepo: { getSongById: (...a: unknown[]) => getSongByIdMock(...a) },
}));
vi.mock("@/lib/db/aggregates/songElements", () => ({
  songElementsRepo: { getElements: (...a: unknown[]) => getElementsMock(...a) },
}));
vi.mock("@/lib/songElements/practice", () => ({
  findPracticeSongs: (...a: unknown[]) => findPracticeSongsMock(...a),
}));
vi.mock("@/lib/elementTendency", () => ({
  getElementTendency: (...a: unknown[]) => getElementTendencyMock(...a),
}));

const { registerAnalyzeChart } = await import("@/lib/mcp/tools/analyzeChart");
const { registerRecommendPractice, NO_SCORE_BASIS_NOTE } = await import("@/lib/mcp/tools/recommendPractice");
const { registerGetMyWeakness } = await import("@/lib/mcp/tools/getMyWeakness");

type Result = { isError?: boolean; content: { text: string }[] };
type Handler = (args: Record<string, unknown>) => Promise<Result>;

function capture(register: (server: never, userId: string) => void): Handler {
  let handler: Handler | undefined;
  register({ registerTool: (_n: string, _c: unknown, h: Handler) => (handler = h) } as never, "user-1");
  return handler!;
}

const SECTION = { from: 10, to: 12, strength: 95 };

describe("analyze_chart", () => {
  const run = capture((s) => registerAnalyzeChart(s));
  beforeEach(() => {
    getSongByIdMock.mockReset();
    getElementsMock.mockReset();
  });

  it("主な要素と、要素ごとの強さ・区間を返す", async () => {
    getSongByIdMock.mockResolvedValue({ title: "曲", difficulty: "ANOTHER", difficultyLevel: 12 });
    getElementsMock.mockResolvedValue([
      { element: "jack", strength: 95, average: 80, share: 0.3, isMain: true, sections: [SECTION] },
      { element: "scratch", strength: 40, average: 30, share: 0, isMain: false, sections: [] },
    ]);
    const res = await run({ songId: 1 });
    const body = JSON.parse(res.content[0]!.text);
    expect(body.mainElements).toEqual(["縦連"]);
    expect(body.elements[0]).toMatchObject({ id: "jack", name: "縦連", strongMeasuresPercent: 30, sections: [{ from: 10, to: 12 }] });
    expect(body.elements[0].topPercent).toBeLessThan(body.elements[1].topPercent);
  });

  it("楽曲がなければエラー、未解析なら説明を返す", async () => {
    getSongByIdMock.mockResolvedValueOnce(undefined);
    getElementsMock.mockResolvedValue([]);
    expect((await run({ songId: 999 })).isError).toBe(true);

    getSongByIdMock.mockResolvedValueOnce({ title: "曲", difficulty: "HYPER", difficultyLevel: 11 });
    const res = await run({ songId: 2 });
    expect(res.isError).toBeUndefined();
    expect(res.content[0]!.text).toContain("まだ解析されていません");
  });
});

describe("recommend_practice", () => {
  const run = capture((s) => registerRecommendPractice(s));
  beforeEach(() => findPracticeSongsMock.mockReset());

  const song = (bpiSongId: number | null, level: number) => ({
    bpiSongId,
    title: `曲${level}`,
    difficulty: "ANOTHER",
    difficultyLevel: level,
    strength: 90,
    isMain: true,
    sections: [SECTION],
  });

  it("☆10 を含むと、スコアの裏付けがないことを示す", async () => {
    findPracticeSongsMock.mockResolvedValue([song(null, 10), song(5, 11)]);
    const res = await run({ element: "jack", levels: ["10", "11"], limit: 20 });
    expect(findPracticeSongsMock).toHaveBeenCalledWith("jack", [10, 11], 20);
    expect(res.content[0]!.text).toContain(NO_SCORE_BASIS_NOTE);
    const items = JSON.parse(res.content[1]!.text);
    expect(items.map((i: { hasScoreBasis: boolean }) => i.hasScoreBasis)).toEqual([false, true]);
    expect(items[0].songId).toBeNull();
  });

  it("☆11・12 だけなら注記を付けない", async () => {
    findPracticeSongsMock.mockResolvedValue([song(5, 11)]);
    const res = await run({ element: "trill", levels: ["11"], limit: 5 });
    expect(res.content[0]!.text).not.toContain(NO_SCORE_BASIS_NOTE);
  });
});

describe("get_my_weakness", () => {
  const run = capture(registerGetMyWeakness);
  beforeEach(() => getElementTendencyMock.mockReset());

  const tendency = (element: string, verdict: string | null, bpiGap: number | null, playedCount = 10) => ({
    element,
    verdict,
    bpiGap,
    totalBpi: 20.456,
    rank: 3,
    total: 100,
    playedCount,
    songCount: 40,
  });

  it("苦手 → 判定なし・どちらでもない → 得意の順に、eBPI と順位を付けて返す", async () => {
    getElementTendencyMock.mockResolvedValue({
      version: "33",
      elements: [
        tendency("jack", "strong", 3),
        tendency("trill", "weak", -2),
        tendency("scratch", null, null, 1),
        tendency("chord", "weak", -5),
        tendency("stairs", "even", 0.5),
      ],
    });
    const res = await run({ version: "33" });
    expect(getElementTendencyMock).toHaveBeenCalledWith("user-1", "33");
    const body = JSON.parse(res.content[0]!.text);
    expect(body.elements.map((e: { id: string }) => e.id)).toEqual(["chord", "trill", "scratch", "stairs", "jack"]);
    expect(body.elements[0]).toEqual({
      id: "chord",
      name: "同時押し",
      verdict: "weak",
      bpiGap: -5,
      elementTotalBpi: 20.46,
      rank: 3,
      rankTotal: 100,
      playedCount: 10,
      songCount: 40,
    });
  });

  it("☆12 のスコアがなければ説明を返す", async () => {
    getElementTendencyMock.mockResolvedValue({ version: "33", elements: [tendency("jack", null, null, 0)] });
    const res = await run({ version: "33" });
    expect(res.content[0]!.text).toContain("スコアがない");
  });
});
