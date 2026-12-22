import { describe, expect, it } from "vitest";
import { S_RANDOM_SONGS, S_RANDOM_TIERS } from "@/constants/iidx/sRandomSongs";
import { recommendedSRandomTier } from "@/lib/tickets/sRandom";

describe("S-RANDOM 難易度表", () => {
  const all = S_RANDOM_TIERS.flatMap((t) => S_RANDOM_SONGS[t]);
  it("同じ譜面が 2 度出ない", () => {
    expect(new Set(all.map((s) => `${s.title}[${s.difficulty}]`)).size).toBe(all.length);
  });
  it("各段階の先頭（基準曲）は、すすめる譜面", () => {
    for (const t of S_RANDOM_TIERS) expect(S_RANDOM_SONGS[t][0]!.recommended).toBe(true);
  });
  it("すすめる譜面だけ段階を返し、難易度の違う譜面や、表にだけ載る譜面は返さない", () => {
    expect(recommendedSRandomTier({ title: "GRID KNIGHT", difficulty: "LEGGENDARIA" })).toBe("C");
    expect(recommendedSRandomTier({ title: "thunder HOUSE NATION Remix", difficulty: "LEGGENDARIA" })).toBe("A");
    expect(recommendedSRandomTier({ title: "GRID KNIGHT", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "mosaic", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Chronos", difficulty: "ANOTHER" })).toBeNull();
    expect(recommendedSRandomTier({ title: "Broken Sword", difficulty: "ANOTHER" })).toBeNull();
  });
});
