import { describe, expect, it } from "vitest";
import type { RecommendedPlayOptions } from "@/types/songs/playOptions";
import { filterByPlayOptions, highlightedOptions } from "@/utils/songs/playOptions";

describe("highlightedOptions", () => {
  it("S-RANDOM と、それを除いて一番上のオプションを返す", () => {
    const random = { option: "RANDOM", hitRate: 0.1, missRate: 0.2 } as const;
    const normal = { option: "正規", topRatio: 0.5 } as const;
    expect(highlightedOptions({ options: [random, normal] })).toEqual(["RANDOM"]);
    expect(highlightedOptions({ options: [{ option: "S-RANDOM", tier: "C" }, normal, random] })).toEqual(["S-RANDOM", "正規"]);
  });
  it("一番上が正規か MIRROR で、もう一方も当たり（上位 10%）なら両方を返す", () => {
    const rRandom = { option: "R-RANDOM", hitRate: 0.5, missRate: 0 } as const;
    const normal = { option: "正規", topRatio: 0.033 } as const;
    const mirror = (topRatio: number) => ({ option: "MIRROR", topRatio }) as const;
    expect(highlightedOptions({ options: [normal, mirror(0.043), rRandom] })).toEqual(["正規", "MIRROR"]);
    expect(highlightedOptions({ options: [normal, rRandom, mirror(0.1)] })).toEqual(["正規", "MIRROR"]);
    expect(highlightedOptions({ options: [normal, mirror(0.101), rRandom] })).toEqual(["正規"]);
    expect(highlightedOptions({ options: [rRandom, normal, mirror(0.043)] })).toEqual(["R-RANDOM"]);
  });
});

describe("filterByPlayOptions", () => {
  const songs = [
    { title: "a", difficulty: "ANOTHER" },
    { title: "a", difficulty: "HYPER" },
    { title: "b", difficulty: "ANOTHER" },
  ];
  const items: RecommendedPlayOptions[] = [
    { title: "a", difficulty: "ANOTHER", "1P": ["正規"], "2P": ["MIRROR"] },
    { title: "b", difficulty: "ANOTHER", "1P": ["S-RANDOM", "RANDOM"], "2P": ["S-RANDOM", "RANDOM"] },
  ];

  it("サイドごとの推奨で絞り、難易度違いや推奨のない譜面は除く", () => {
    expect(filterByPlayOptions(songs, items, "1P", ["正規"])).toEqual([songs[0]]);
    expect(filterByPlayOptions(songs, items, "2P", ["正規"])).toEqual([]);
    expect(filterByPlayOptions(songs, items, "2P", ["MIRROR"])).toEqual([songs[0]]);
  });

  it("複数選ぶと、どれかが推奨の譜面を残す", () => {
    expect(filterByPlayOptions(songs, items, "1P", ["正規", "S-RANDOM"])).toEqual([songs[0], songs[2]]);
  });
});
