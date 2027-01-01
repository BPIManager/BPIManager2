import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  getSongById: vi.fn(), getPatternScores: vi.fn(), getCounts: vi.fn(),
  loadSongChart: vi.fn(), findSongsByOption: vi.fn(), getOptionReasons: vi.fn(),
  buildHitGuide: vi.fn(), buildHitGuideFromScores: vi.fn(), chartNotesText: vi.fn(), chartFigures: vi.fn(), renderChartPng: vi.fn(),
}));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { getSongById: m.getSongById } }));
vi.mock("@/lib/db/domains/songPatterns", () => ({ songPatternsRepo: { getPatternScores: m.getPatternScores } }));
vi.mock("@/lib/db/domains/songOptionVotes", () => ({ songOptionVotesRepo: { getCounts: m.getCounts } }));
vi.mock("@/lib/tickets/chartSource", () => ({ loadSongChart: m.loadSongChart }));
vi.mock("@/lib/tickets/optionReasons", () => ({ findSongsByOption: m.findSongsByOption, getOptionReasons: m.getOptionReasons }));
vi.mock("@/lib/tickets/hitGuide", () => ({ buildHitGuide: m.buildHitGuide, buildHitGuideFromScores: m.buildHitGuideFromScores }));
vi.mock("@/lib/tickets/hitGuide/figures", () => ({ chartFigures: m.chartFigures }));
vi.mock("@/lib/tickets/hitGuide/chartNotes", () => ({ chartNotesText: m.chartNotesText }));

vi.mock("@/lib/tickets/hitGuide/chartImage", () => ({ renderChartPng: m.renderChartPng }));

const { registerFindSongsByOption } = await import("@/lib/mcp/tools/findSongsByOption");
const { registerGetPlayOptions } = await import("@/lib/mcp/tools/getPlayOptions");
const { registerGetHitPatterns } = await import("@/lib/mcp/tools/getHitPatterns");
const { registerGetChartNotes } = await import("@/lib/mcp/tools/getChartNotes");
const { registerShowChartImage } = await import("@/lib/mcp/tools/showChartImage");
const { chartNotesSchema, chartImageSchema, hitPatternsSchema, playOptionsSchema, findSongsByOptionSchema } = await import("@/lib/mcp/schemas");

type Result = { isError?: boolean; content: { text: string }[] };
type Handler = (args: Record<string, unknown>) => Promise<Result>;
function capture(register: (server: never) => void): Handler {
  let handler: Handler | undefined;
  register({ registerTool: (_n: string, _c: unknown, h: Handler) => (handler = h) } as never);
  return handler!;
}
const body = (r: Result) => JSON.parse(r.content.at(-1)!.text);
const SONG = { title: "曲", difficulty: "ANOTHER", difficultyLevel: 12, notes: 10, textage: "x", bpm: "158" };

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset());
  m.getSongById.mockResolvedValue(SONG);
});

describe("find_songs_by_option", () => {
  it("limit 件に絞り、全体の件数と並び順を伝える", async () => {
    m.findSongsByOption.mockResolvedValue([{ songId: 1 }, { songId: 2 }, { songId: 3 }]);
    const res = await capture(registerFindSongsByOption)({ option: "S-RANDOM", side: "2P", levels: ["12"], limit: 2 });
    expect(m.findSongsByOption).toHaveBeenCalledWith("S-RANDOM", "2P", [12]);
    expect(res.content[0]!.text).toContain("3件");
    expect(res.content[0]!.text).toContain("検証していない");
    expect(body(res)).toHaveLength(2);
  });
});

describe("get_play_options", () => {
  const run = capture(registerGetPlayOptions);
  it("そのサイドの高評価だけを付ける", async () => {
    m.getOptionReasons.mockResolvedValue({ recommended: ["RANDOM"] });
    m.getCounts.mockResolvedValue([{ side: "1P", option: "RANDOM", count: 3 }, { side: "2P", option: "正規", count: 9 }]);
    expect(body(await run({ songId: 1, side: "1P" }))).toMatchObject({ recommended: ["RANDOM"], upvotes: { RANDOM: 3 } });
  });
  it("譜面が読めれば形を付け、読めなければ null にする", async () => {
    m.getOptionReasons.mockResolvedValue({});
    m.getCounts.mockResolvedValue([]);
    m.chartFigures.mockReturnValue([{ name: "二重トリル" }]);
    m.loadSongChart.mockResolvedValueOnce("chart").mockResolvedValueOnce(null);
    expect(body(await run({ songId: 1, side: "2P" })).figures).toEqual([{ name: "二重トリル" }]);
    expect(body(await run({ songId: 1, side: "2P" })).figures).toBeNull();
  });
  it("楽曲がなければエラー、データがなければ説明を返す", async () => {
    m.getCounts.mockResolvedValue([]);
    m.getOptionReasons.mockResolvedValue(null);
    expect((await run({ songId: 1, side: "1P" })).content[0]!.text).toContain("まだありません");
    m.getSongById.mockResolvedValue(undefined);
    expect((await run({ songId: 1, side: "1P" })).isError).toBe(true);
  });
});

describe("get_hit_patterns", () => {
  const run = capture(registerGetHitPatterns);
  it("譜面が読めれば譜面から作り、小節範囲を渡す", async () => {
    const chart = { notes: [{ measure: 9 }] };
    m.loadSongChart.mockResolvedValue(chart);
    m.buildHitGuide.mockReturnValue({ hitShapes: [], bestPattern: "2361547", marks: [{ kind: "check", from: 10, to: 12, keys: [1, 4, 7] }] });
    expect(body(await run({ songId: 1, side: "1P", limit: 5, focusFrom: 3, focusTo: 9 }))).toMatchObject({ focus: { from: 3, to: 9 }, hitShapes: [], chartUrl: "https://bpi2.poyashi.me/songs/1/chart?pattern=2361547&side=1P&mark=check.10-12.147" });
    expect(m.buildHitGuide).toHaveBeenCalledWith(chart, { side: "1P", limit: 5, focus: { from: 3, to: 9 } });
    expect((await run({ songId: 1, side: "1P", limit: 5, focusFrom: 10, focusTo: 12 })).isError).toBe(true);
  });
  it("譜面が読めなければ保存した点から作り、小節の根拠がないことを伝える", async () => {
    m.loadSongChart.mockResolvedValue(null);
    m.buildHitGuideFromScores.mockReturnValue({ hitShapes: [], bestPattern: "2361547" });
    const res = body(await run({ songId: 1, side: "1P", limit: 5 }));
    expect(res.note).toContain("推測で補わない");
    expect(res.chartUrl).toBe("https://bpi2.poyashi.me/songs/1/chart?pattern=2361547&side=1P");
    expect((await run({ songId: 1, side: "1P", limit: 5, focusFrom: 1, focusTo: 2 })).isError).toBe(true);
  });
  it("小節範囲が片方だけ・逆順ならエラー", async () => {
    expect((await run({ songId: 1, side: "1P", limit: 5, focusFrom: 1 })).isError).toBe(true);
    expect((await run({ songId: 1, side: "1P", limit: 5, focusFrom: 5, focusTo: 2 })).isError).toBe(true);
  });
});

describe("get_chart_notes", () => {
  const run = capture(registerGetChartNotes);
  it("16 小節を超える範囲は断る", async () => {
    m.loadSongChart.mockResolvedValue("chart");
    m.chartNotesText.mockReturnValue([]);
    expect((await run({ songId: 1, fromMeasure: 1, toMeasure: 17 })).isError).toBe(true);
    expect((await run({ songId: 1, fromMeasure: 1, toMeasure: 16 })).isError).toBeUndefined();
  });
  it("配置は 1〜7 を 1 回ずつ使った 7 桁だけを受け付ける", () => {
    const ok = (pattern: string) => chartNotesSchema.safeParse({ songId: 1, fromMeasure: 1, toMeasure: 2, pattern }).success;
    expect(ok("2641753")).toBe(true);
    expect(ok("1123456")).toBe(false);
    expect(ok("1234568")).toBe(false);
  });
});

describe("show_chart_image", () => {
  const run = capture(registerShowChartImage);
  const args = { songId: 1, side: "2P", ranges: [{ kind: "check", label: "判別箇所", from: 1, to: 2, highlightKeys: [1, 4, 7] }], patterns: [{ label: "当たり", pattern: "2361547" }] };

  it("PNG と、配置ごとの譜面ページ・textage のリンクを返す", async () => {
    m.getSongById.mockResolvedValue({ ...SONG, textage: "24/rageagst.html?1AC00" });
    m.loadSongChart.mockResolvedValue({ measureLens: { 1: 128, 2: 128 } });
    m.renderChartPng.mockReturnValue(Buffer.from("png"));
    const res = await run(args);
    expect(res.content[0]).toEqual({ type: "image", data: Buffer.from("png").toString("base64"), mimeType: "image/png" });
    expect(res.content[1]!.text).toContain("textage: https://textage.cc/score/24/rageagst.html?2AC00R0236154701234567");
    // ページの pattern は 1P の並びなので、2P の並びは左右逆にする
    expect(res.content[1]!.text).toContain("https://bpi2.poyashi.me/songs/1/chart?pattern=7451632&side=2P&mark=check.1-2.147");
  });

  it("1 つでも 4 小節を超える範囲か、譜面にない小節は断る", async () => {
    m.loadSongChart.mockResolvedValue({ measureLens: { 1: 128 } });
    const withRange = (from: number, to: number) => run({ ...args, ranges: [{ label: "a", from: 1, to: 1, highlightKeys: [] }, { label: "b", from, to, highlightKeys: [] }] });
    expect((await withRange(1, 5)).isError).toBe(true);
    expect((await withRange(50, 51)).isError).toBe(true);
    expect((await withRange(1, 2)).isError).toBe(true);
    expect(m.renderChartPng).not.toHaveBeenCalled();
  });

  it("配置は 3 つまで", () => {
    const ok = (n: number) => chartImageSchema.safeParse({ songId: 1, side: "1P", ranges: [{ label: "a", from: 1, to: 1 }], patterns: Array(n).fill({ label: "正規", pattern: "1234567" }) }).success;
    expect(ok(3)).toBe(true);
    expect(ok(4)).toBe(false);
  });
});

it("サイドを省くと断る（黙って 1P で答えさせない）", () => {
  const missing = (r: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) => !r.success && r.error!.issues.some((i) => i.path[0] === "side");
  expect(missing(hitPatternsSchema.safeParse({ songId: 1 }))).toBe(true);
  expect(missing(playOptionsSchema.safeParse({ songId: 1 }))).toBe(true);
  expect(missing(findSongsByOptionSchema.safeParse({ option: "RANDOM" }))).toBe(true);
  expect(hitPatternsSchema.safeParse({ songId: 1, side: "2P" }).success).toBe(true);
});
