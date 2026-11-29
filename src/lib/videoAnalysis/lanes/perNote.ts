import type { Note } from "@/types/videoAnalysis/chart";

/** 帯に入った時刻の許容差（ms） */
const TOL = 25;

/**
 * ノーツごとに、画面のどのレーンに流れてきたかを決める（S-RANDOM など、配置が曲の途中で変わるとき用）。
 * 同じ時刻の鍵盤ノーツ（同時押し）は、その時刻に帯へ入ったレーンに順に割り当てる。同時押しの中の対応までは決まらない
 * @param a 上の帯の、画面のレーンごとの通過時刻（昇順）
 * @param lead 帯に入ってから判定表が増えるまで（ms）
 * @returns ノーツの通し番号 - 1 → 画面のレーン（見つからなければ null）
 */
export function perNoteLanes(notes: Note[], a: number[][], offset: number, lead: number): (number | null)[] {
  const used = a.map((l) => new Uint8Array(l.length));
  const out: (number | null)[] = new Array(notes.length).fill(null);
  const byTime = Map.groupBy(notes, (n) => n.ms);
  for (const [ms, group] of byTime) {
    const te = ms + offset - lead;
    const lanes: number[] = [];
    for (let lane = 1; lane < 8; lane++) {
      const list = a[lane]!;
      const i = list.findIndex((t, k) => !used[lane]![k] && Math.abs(t - te) <= TOL);
      if (i >= 0) {
        used[lane]![i] = 1;
        lanes.push(lane);
      }
    }
    for (const n of group) {
      if (n.lane === 0) out[n.index - 1] = 0;
      else out[n.index - 1] = lanes.shift() ?? null;
    }
  }
  return out;
}
