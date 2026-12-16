import { describe, it, expect } from "vitest";
import {
  buildTrophies,
  normalizeProfileSections,
  parseProfileLinks,
  profileLinksSchema,
  parseProfileSections,
  trophyTier,
} from "@/utils/profile/settings";
import {
  inkForColor,
  toHeaderBackground,
} from "@/utils/profile/headerBackground";
import { PROFILE_SECTION_KEYS } from "@/constants/profile/settings";

const values = (total: number | null, notes: number | null = null) => ({
  total,
  NOTES: notes,
  CHORD: null,
  PEAK: null,
  CHARGE: null,
  SCRATCH: null,
  SOFLAN: null,
});

describe("trophyTier", () => {
  it("10 刻みで切り捨て、10 未満は null、100 で止める", () => {
    expect(trophyTier(null)).toBeNull();
    expect(trophyTier(9.99)).toBeNull();
    expect(trophyTier(10)).toBe(10);
    expect(trophyTier(59.9)).toBe(50);
    expect(trophyTier(123)).toBe(100);
  });
});

describe("buildTrophies", () => {
  it("部門ごとにバージョンをまたいだ最高値と、それを出したバージョンを選ぶ", () => {
    const trophies = buildTrophies([
      { version: "32", values: values(48.2, 20) },
      { version: "33", values: values(41, 35.5) },
    ]);
    expect(trophies.find((t) => t.category === "total")).toEqual({
      category: "total",
      tier: 40,
      best: 48.2,
      version: "32",
      reachedAt: null,
    });
    expect(trophies.find((t) => t.category === "NOTES")?.version).toBe("33");
    expect(trophies.find((t) => t.category === "SOFLAN")?.tier).toBeNull();
  });
});

describe("profile sections", () => {
  it("知らないキー・重複を除き、足りないセクションを末尾に表示で足す", () => {
    const result = normalizeProfileSections([
      { key: "radar", visible: false },
      { key: "radar", visible: true },
      { key: "unknown" as "radar", visible: true },
    ]);
    expect(result[0]).toEqual({ key: "radar", visible: false });
    expect(result).toHaveLength(PROFILE_SECTION_KEYS.length);
    expect(result.slice(1).every((s) => s.visible)).toBe(true);
  });

  it("壊れた JSON は既定の並びにする", () => {
    expect(parseProfileSections("{oops").map((s) => s.key)).toEqual([
      ...PROFILE_SECTION_KEYS,
    ]);
  });
});

describe("parseProfileLinks", () => {
  it("形の合わない ID は捨てる", () => {
    const raw = JSON.stringify([
      { kind: "x", value: "bpim_2" },
      { kind: "note", value: "a/b" },
      { kind: "web", value: "evil" },
    ]);
    expect(parseProfileLinks(raw)).toEqual([{ kind: "x", value: "bpim_2" }]);
  });

  it("同じサービスの 2 件目以降は捨てる", () => {
    const raw = JSON.stringify([
      { kind: "x", value: "first" },
      { kind: "note", value: "bpim2" },
      { kind: "x", value: "second" },
    ]);
    expect(parseProfileLinks(raw)).toEqual([
      { kind: "x", value: "first" },
      { kind: "note", value: "bpim2" },
    ]);
  });
});

describe("profileLinksSchema", () => {
  it("同じサービスのリンクが 2 件あると通さない", () => {
    expect(
      profileLinksSchema.safeParse([
        { kind: "x", value: "first" },
        { kind: "x", value: "second" },
      ]).success,
    ).toBe(false);
    expect(
      profileLinksSchema.safeParse([
        { kind: "x", value: "first" },
        { kind: "youtube", value: "channel" },
      ]).success,
    ).toBe(true);
  });
});

describe("header background", () => {
  it("明るい色には黒、暗い色には白の文字", () => {
    expect(inkForColor("#fde047")).toBe("dark");
    expect(inkForColor("#1e3a8a")).toBe("light");
  });

  it("アップロード先以外の画像 URL は背景なしとして読む", () => {
    expect(toHeaderBackground("image", "https://example.com/a.jpg")).toBeNull();
    expect(
      toHeaderBackground(
        "image",
        "https://firebasestorage.googleapis.com/v0/b/x/o/a.jpg",
      )?.type,
    ).toBe("image");
  });
});

describe("trophyThresholds / withReachedAt", () => {
  it("届いた段だけを問い合わせ、日時を ISO で添える", async () => {
    const { trophyThresholds, withReachedAt, buildTrophies } =
      await import("@/utils/profile/settings");
    const trophies = buildTrophies([
      {
        version: "33",
        values: {
          total: 42.5,
          NOTES: 9,
          CHORD: null,
          PEAK: null,
          CHARGE: null,
          SCRATCH: null,
          SOFLAN: null,
        },
      },
    ]);
    expect(trophyThresholds(trophies)).toEqual({ total: 40 });
    const done = withReachedAt(trophies, {
      total: new Date("2026-03-04T12:15:00Z"),
    });
    expect(done.find((t) => t.category === "total")?.reachedAt).toBe(
      "2026-03-04T12:15:00.000Z",
    );
    expect(done.find((t) => t.category === "NOTES")?.reachedAt).toBeNull();
  });
});
