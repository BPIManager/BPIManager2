import type { OcrBox } from "@/types/videoAnalysis/layout";
import type { Side } from "@/types/videoAnalysis/playback";
import { normalizeTitle, normalizedSimilarity } from "@/lib/videoAnalysis/title/normalize";

/** レーンカバーの下に出る文字。プレーする側のレーンの上にある */
const LANE_LABELS = ["SUB-LENGTH", "NOTES TIME", "GROOVE GAUGE"];

/**
 * 画面のどちら側でプレーしているか。レーンの上の文字（SUB-LENGTH など）が画面の左半分にあれば 1P、右半分なら 2P。
 * 見つからなければ null
 */
export function sideOf(boxes: OcrBox[], width: number): Side | null {
  const xs: number[] = [];
  for (const b of boxes) {
    const t = normalizeTitle(b.text);
    if (LANE_LABELS.some((l) => normalizedSimilarity(t, normalizeTitle(l)) >= 0.75)) xs.push((b.x0 + b.x1) / 2);
  }
  if (xs.length === 0) return null;
  const left = xs.filter((x) => x < width / 2).length;
  return left * 2 >= xs.length ? "1P" : "2P";
}
