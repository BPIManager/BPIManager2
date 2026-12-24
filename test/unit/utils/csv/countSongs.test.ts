import { describe, expect, it } from "vitest";
import { countCsvSongs } from "@/utils/csv/countSongs";

const HEADER =
  "タイトル,HYPER クリアタイプ,HYPER スコア,HYPER ミスカウント,ANOTHER クリアタイプ,ANOTHER スコア,ANOTHER ミスカウント,最終プレー日時";

describe("countCsvSongs", () => {
  it("同じ曲の譜面をまとめて曲数を数え、未プレイの譜面は数えない", () => {
    const csv = [
      HEADER,
      "A,CLEAR,1000,3,CLEAR,2000,5,2026-12-01 12:00",
      "B,NO PLAY,0,---,CLEAR,1800,5,2026-12-01 12:00",
      "C,NO PLAY,0,---,NO PLAY,0,---,2026-12-01 12:00",
    ].join("\n");
    expect(countCsvSongs(csv)).toEqual({ songs: 2, charts: 3 });
  });

  it("読み取れない形式は null", () => {
    expect(countCsvSongs("abc")).toBeNull();
  });
});
