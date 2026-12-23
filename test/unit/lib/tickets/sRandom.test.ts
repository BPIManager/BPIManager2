import { describe, expect, it } from "vitest";
import { S_RANDOM_SONGS, S_RANDOM_TIERS } from "@/constants/iidx/sRandomSongs";
import { recommendedSRandomTier } from "@/lib/tickets/sRandom";

describe("S-RANDOM 難易度表", () => {
  const all = S_RANDOM_TIERS.flatMap((t) => S_RANDOM_SONGS[t]);
  it("同じ譜面が 2 度出ない", () => {
    expect(new Set(all.map((s) => `${s.title}[${s.difficulty}]`)).size).toBe(all.length);
  });
  it("すすめる譜面のある段階では、先頭（基準曲）もすすめる譜面", () => {
    const tiers = S_RANDOM_TIERS.filter((t) => S_RANDOM_SONGS[t].some((s) => s.recommended));
    expect(tiers).toEqual(["A", "B", "C", "D"]);
    for (const t of tiers) expect(S_RANDOM_SONGS[t][0]!.recommended).toBe(true);
  });
  it("すすめる譜面だけ段階を返し、難易度の違う譜面や、表にだけ載る譜面は返さない", () => {
    expect(recommendedSRandomTier({ title: "GRID KNIGHT", difficulty: "LEGGENDARIA" })).toBe("C");
    expect(recommendedSRandomTier({ title: "thunder HOUSE NATION Remix", difficulty: "LEGGENDARIA" })).toBe("A");
    expect(recommendedSRandomTier({ title: "GRID KNIGHT", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "mosaic", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Chronos", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Broken Sword", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Inner Spirit", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Timepiece phase II", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Timepiece phase II (CN Ver.)", difficulty: "ANOTHER" })).toBeNull();
    // 細かい打鍵が長く続く譜面と、何度も混ざる譜面
    for (const title of ["LIKE A VAMPIRE", "THE FALLEN", "SABER WING", "Kailua"]) expect(recommendedSRandomTier({ title, difficulty: "ANOTHER" })).toBeNull();
    for (const title of ["Explorer feat. ぷにぷに電機", "IDOL syndrome."]) expect(recommendedSRandomTier({ title, difficulty: "LEGGENDARIA" })).toBeNull();
    // 最長 17 連・9 か所で、向くと判断している
    expect(recommendedSRandomTier({ title: "255", difficulty: "ANOTHER" })).toBe("A");
    expect(recommendedSRandomTier({ title: "Rise'n Beauty", difficulty: "LEGGENDARIA" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Blue Rain", difficulty: "LEGGENDARIA" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Blue Rain", difficulty: "ANOTHER" })).toBe("C");
    expect(recommendedSRandomTier({ title: "龍王の霊廟(Mausoleum Of The Primal Dragon)", difficulty: "LEGGENDARIA" })).toBeNull();
    expect(recommendedSRandomTier({ title: "龍王の霊廟(Mausoleum Of The Primal Dragon)", difficulty: "ANOTHER" })).toBe("B");
  });
});
