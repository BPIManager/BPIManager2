import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSongById: vi.fn(),
  getElements: vi.fn(),
  rankWithElement: vi.fn(),
}));

vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { getSongById: mocks.getSongById } }));
vi.mock("@/lib/db/aggregates/songElements", () => ({ songElementsRepo: { getElements: mocks.getElements } }));
vi.mock("@/lib/tickets/focusRanking", () => ({ rankWithElement: mocks.rankWithElement }));

const { defaultSlot, focusOf, otherFocusOptions, resolveFocus } = await import("@/lib/subhandlers/songs/_shared");

const OPTIONS = [{ slot: 1, element: "stairs" as const, margin: 20 }];

beforeEach(() => vi.clearAllMocks());

describe("focusOf", () => {
  it("省略時は譜面ごとの既定", () => {
    expect(focusOf(undefined)).toEqual({ auto: true });
  });

  it("0〜3 は slot、要素の id は要素として受け付ける", () => {
    expect(focusOf("0")).toEqual({ slot: 0 });
    expect(focusOf("3")).toEqual({ slot: 3 });
    expect(focusOf("doubleStairs")).toEqual({ element: "doubleStairs" });
  });

  it("それ以外は null", () => {
    expect(focusOf("4")).toBeNull();
    expect(focusOf("toString")).toBeNull();
    expect(focusOf(["1"])).toBeNull();
  });
});

describe("defaultSlot", () => {
  it("いちばん強い要素が並びで楽になる要素で、ほかより十分に強ければ slot 1", () => {
    expect(defaultSlot(OPTIONS)).toBe(1);
  });

  it("ほかの要素との差が小さければ譜面全体（0）", () => {
    expect(defaultSlot([{ slot: 1, element: "stairs", margin: 14.9 }, { slot: 2, element: "trill", margin: -5 }])).toBe(0);
  });

  it("並びで楽にならない要素（物量・ソフランなど）は、差が大きくても譜面全体（0）", () => {
    expect(defaultSlot([{ slot: 1, element: "density", margin: 40 }])).toBe(0);
    expect(defaultSlot([{ slot: 1, element: "soflan", margin: 40 }])).toBe(0);
  });

  it("重視できる要素がない譜面は譜面全体（0）", () => {
    expect(defaultSlot([])).toBe(0);
  });
});

describe("resolveFocus", () => {
  it("既定は defaultSlot の slot を使う", async () => {
    expect(await resolveFocus(1, { auto: true }, OPTIONS)).toEqual({ slot: 1 });
    expect(await resolveFocus(1, { auto: true }, [{ slot: 1, element: "stairs", margin: 3 }])).toEqual({ slot: 0 });
  });

  it("slot はそのまま使う", async () => {
    expect(await resolveFocus(1, { slot: 0 }, OPTIONS)).toEqual({ slot: 0 });
  });

  it("保存した slot の要素は、計算せずにその slot を使う", async () => {
    expect(await resolveFocus(1, { element: "stairs" }, OPTIONS)).toEqual({ slot: 1 });
    expect(mocks.rankWithElement).not.toHaveBeenCalled();
  });

  it("保存していない要素は、譜面ページから順位を計算する", async () => {
    const ranking = { order: ["1234567"], byPattern: new Map() };
    mocks.getSongById.mockResolvedValue({ songId: 1, difficulty: "ANOTHER", notes: 1500, textage: "x/y.html?1AC00" });
    mocks.rankWithElement.mockResolvedValue(ranking);
    expect(await resolveFocus(1, { element: "doubleStairs" }, OPTIONS)).toEqual({ ranking });
    expect(mocks.rankWithElement).toHaveBeenCalledWith({ songId: 1, difficulty: "ANOTHER", notes: 1500, textage: "x/y.html?1AC00" }, "doubleStairs");
  });

  it("譜面ページのない譜面は null", async () => {
    mocks.getSongById.mockResolvedValue({ songId: 1, difficulty: "ANOTHER", notes: 1500, textage: null });
    expect(await resolveFocus(1, { element: "doubleStairs" }, OPTIONS)).toBeNull();
  });
});

describe("otherFocusOptions", () => {
  it("保存した slot の要素を除き、主な要素を選ぶときと同じ順に並べる", async () => {
    mocks.getElements.mockResolvedValue([
      { element: "stairs", average: 90, strength: 90, share: 0.5 },
      { element: "jack", average: 10, strength: 20, share: 0 },
      { element: "doubleStairs", average: 30, strength: 80, share: 0.1 },
    ]);
    expect(await otherFocusOptions(1, OPTIONS)).toEqual(["doubleStairs", "jack"]);
  });
});
