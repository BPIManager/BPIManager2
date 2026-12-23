import { describe, expect, it, vi } from "vitest";
import { S_RANDOM_SONGS, S_RANDOM_TIERS } from "@/constants/iidx/sRandomSongs";
import { OPTION_PATTERNS } from "@/lib/tickets/playOptions";

const sRandomSong = S_RANDOM_TIERS.flatMap((t) => S_RANDOM_SONGS[t]).find((s) => s.recommended)!;
const good = (pattern: string) => new Map(OPTION_PATTERNS.map((p) => [p, p === pattern ? 0.01 : 0.5]));

vi.mock("@/lib/db/domains/songs/master", () => ({
  songMasterRepo: {
    listTextageCharts: async () => [
      { songId: 1, title: "a", difficulty: "ANOTHER" },
      { songId: 2, title: "並びのない譜面", difficulty: "ANOTHER" },
      { songId: 3, title: sRandomSong.title, difficulty: sRandomSong.difficulty },
    ],
  },
}));
vi.mock("@/lib/db/domains/songPatterns", () => ({
  songPatternsRepo: { getAllTopRatios: async () => new Map([[1, good("1234567")], [3, good("7654321")]]) },
}));

const { getRecommendedPlayOptions } = await import("@/lib/tickets/recommendedOptions");

describe("getRecommendedPlayOptions", () => {
  it("サイドごとの推奨を返し、当たり譜面のない譜面は含めない", async () => {
    expect(await getRecommendedPlayOptions()).toEqual([
      { title: "a", difficulty: "ANOTHER", "1P": ["正規"], "2P": ["MIRROR"] },
      { title: sRandomSong.title, difficulty: sRandomSong.difficulty, "1P": ["S-RANDOM", "MIRROR"], "2P": ["S-RANDOM", "正規"] },
    ]);
  });
});
