import type { Chart, ChartRef } from "@/types/videoAnalysis/chart";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";
import { analyze } from "@/lib/videoAnalysis/analysis/assign";
import { toCountFrames, judgedCount } from "@/lib/videoAnalysis/judge/counts";
import { onsets } from "@/lib/videoAnalysis/lanes/band";
import { findMapping } from "@/lib/videoAnalysis/lanes/mapping";
import { perNoteLanes } from "@/lib/videoAnalysis/lanes/perNote";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";

/** 配置が曲を通して同じとみなす、一致の割合 */
const FIXED_MATCH = 0.95;

/** 判定表の最終値から求めた判定済みノーツ数（譜面の特定に使う） */
export function judgedNotes(scan: ScanResult): number {
  const frames = toCountFrames(scan.panels, scan.frameMs);
  const last = frames[frames.length - 1];
  return last ? judgedCount(last.counts) : 0;
}

/** 読み取りと譜面から、ノーツごとの判定と配置を決める */
export function buildResult(scan: ScanResult, ref: ChartRef, chart: Chart): PlaybackResult {
  const analysis = analyze(chart, toCountFrames(scan.panels, scan.frameMs));
  const chartLane = Array.from({ length: 8 }, (_, l) => chart.notes.filter((n) => n.lane === l).map((n) => n.ms));
  const a = onsets(scan.bandA, scan.frameMs);
  const mapping = findMapping(a, onsets(scan.bandB, scan.frameMs), chartLane, analysis.offsetMs, PROFILES[scan.layout.profile]);
  // 配置が曲の途中で変わる（S-RANDOM など）なら、ノーツごとに画面のレーンを調べる
  if (mapping.match < FIXED_MATCH) mapping.noteLanes = perNoteLanes(chart.notes, a, analysis.offsetMs, mapping.leadMs);
  return { ref, chart, analysis, mapping };
}
