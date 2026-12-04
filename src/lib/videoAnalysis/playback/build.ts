import type { Chart, ChartRef } from "@/types/videoAnalysis/chart";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";
import { analyze } from "@/lib/videoAnalysis/analysis/assign";
import { toCountFrames, judgedCount } from "@/lib/videoAnalysis/judge/counts";
import { onsets } from "@/lib/videoAnalysis/lanes/band";
import { findMapping } from "@/lib/videoAnalysis/lanes/mapping";
import { perNoteLanes } from "@/lib/videoAnalysis/lanes/perNote";
import { bandTime } from "@/lib/videoAnalysis/lanes/timeline";

/**
 * 配置が曲を通して同じとみなす、一致の割合。CN の終点など、帯では拾えないノーツがあるので 1 にはならない
 * （曲を通して同じなら 0.9 以上、S-RANDOM なら 0.4 前後）
 */
const FIXED_MATCH = 0.8;

/** 映像の 1 フレームの長さ（ms。フレームの時刻の間隔の中央値） */
function framePeriod(frameMs: ArrayLike<number>): number {
  const d: number[] = [];
  for (let i = 1; i < frameMs.length; i++) d.push(frameMs[i]! - frameMs[i - 1]!);
  d.sort((a, b) => a - b);
  return d[d.length >> 1] ?? 1000 / 60;
}

/** 判定表の最終値から求めた判定済みノーツ数（譜面の特定に使う） */
export function judgedNotes(scan: ScanResult): number {
  const frames = toCountFrames(scan.panels, scan.frameMs);
  const last = frames[frames.length - 1];
  return last ? judgedCount(last.counts) : 0;
}

/** 読み取りと譜面から、ノーツごとの判定と配置を決める */
export function buildResult(scan: ScanResult, ref: ChartRef, chart: Chart): PlaybackResult {
  const analysis = analyze(chart, toCountFrames(scan.panels, scan.frameMs), framePeriod(scan.frameMs));
  const judgeY = scan.layout.judgeLineY;
  const bands = scan.layout.bands;
  // 帯の全体で見た通過と、上端の細い所で見た通過のうち、配置がよく合う方を使う
  // （HI-SPEED が遅く、ノーツが詰まって並ぶ動画では、細い所の方が続けて来たノーツを分けられる）
  const read = (bitsA: Uint8Array, bitsB: Uint8Array) => {
    const a = onsets(bitsA, scan.frameMs);
    const b = onsets(bitsB, scan.frameMs);
    return { a, b, mapping: findMapping(a, b, chart.notes, chart.tempo, analysis.offsetMs, bands, judgeY) };
  };
  let best = read(scan.bandA, scan.bandB);
  if (best.mapping.match < FIXED_MATCH) {
    const thin = read(scan.bandAThin, scan.bandBThin);
    if (thin.mapping.match > best.mapping.match) best = thin;
  }
  const { a, b, mapping } = best;
  // 配置が曲の途中で変わる（S-RANDOM など）なら、ノーツごとに画面のレーンを調べる
  if (mapping.match < FIXED_MATCH)
    mapping.noteLanes = perNoteLanes(chart.notes, [
      { onsets: a, time: (n) => bandTime(n, analysis.offsetMs, mapping, chart.tempo, "a") },
      { onsets: b, time: (n) => bandTime(n, analysis.offsetMs, mapping, chart.tempo, "b") },
    ]);
  return { ref, chart, analysis, mapping };
}
