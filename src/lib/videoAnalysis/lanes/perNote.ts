import type { Note } from "@/types/videoAnalysis/chart";
import { groupBy } from "@/utils/common/groupBy";

/** 帯に入った時刻の許容差（ms） */
const TOL = 25;

type Band = { onsets: number[][]; time: (n: Note) => number };

/**
 * ノーツごとに、画面のどのレーンに流れてきたかを決める（S-RANDOM など、配置が曲の途中で変わるとき用）。
 * 同じ時刻の鍵盤ノーツ（同時押し）は、その時刻に帯へ入ったレーンに順に割り当てる。同時押しの中の対応までは決まらない。
 * 上の帯で見つからなかった分は、下の帯でも探す（判定の文字やエフェクトで、片方の帯だけ読めないことがある）
 * @param bands 上の帯・下の帯の、画面のレーンごとの通過時刻（昇順）と、ノーツがその帯に入る映像の時刻
 * @returns ノーツの通し番号 - 1 → 画面のレーン（どちらの帯でも見つからなければ null）
 */
export function perNoteLanes(notes: Note[], bands: Band[]): (number | null)[] {
  const used = bands.map((b) => b.onsets.map((l) => new Uint8Array(l.length)));
  const out: (number | null)[] = new Array(notes.length).fill(null);
  const byTime = groupBy(notes, (n) => n.ms);
  for (const group of byTime.values()) {
    const keys = group.filter((n) => n.lane !== 0);
    for (const n of group) if (n.lane === 0) out[n.index - 1] = 0;
    const lanes = new Set<number>();
    bands.forEach((band, bi) => {
      if (lanes.size >= keys.length) return;
      const te = band.time(group[0]!);
      for (let lane = 1; lane < 8 && lanes.size < keys.length; lane++) {
        if (lanes.has(lane)) continue;
        const list = band.onsets[lane]!;
        const i = list.findIndex((t, k) => !used[bi]![lane]![k] && Math.abs(t - te) <= TOL);
        if (i >= 0) {
          used[bi]![lane]![i] = 1;
          lanes.add(lane);
        }
      }
    });
    const found = [...lanes].sort((x, y) => x - y);
    for (const n of keys) out[n.index - 1] = found.shift() ?? null;
  }
  return out;
}
