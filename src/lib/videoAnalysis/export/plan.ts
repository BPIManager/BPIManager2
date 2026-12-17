import type { Clap, ExportOptions, MarkFilter, OverlayLabels, Scene, SceneMeasure, SceneNote } from "@/types/videoAnalysis/export";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { keepsLaneOrder, mainElements } from "@/lib/videoAnalysis/analysis/elements";
import { summarize } from "@/lib/videoAnalysis/analysis/summary";
import { autoStatsRect } from "@/lib/videoAnalysis/export/overlay/stats";
import { toCountFrames } from "@/lib/videoAnalysis/judge/counts";
import { judgeLineTime, laneKnown, knownScreenLane, noteScreenLane } from "@/lib/videoAnalysis/lanes/timeline";
import { msToPos, posToMs } from "@bpim/textage";
import type { Rect } from "@/types/videoAnalysis/video";
import type { ProfileId } from "@/types/videoAnalysis/layout";

/** 印を付けるか。FAST/SLOW だけを選んだときは、FAST/SLOW の付く GR/GD に印を付ける */
function wanted(n: SceneNote, f: MarkFilter): boolean {
  const timed = n.timing === "fast" || n.timing === "slow";
  if (n.judge === "bd" || n.judge === "poor") return f.miss;
  if (n.judge === "gd") return f.good || (f.timing && timed);
  if (n.judge === "gr") return f.great || (f.timing && timed);
  return false;
}

/**
 * BGA の枠が見つからないとき（曲の動画が暗い・動きが少ないなど）の位置。配置ごとに違い、
 * 2P では 1P の位置（右寄り）に出すと鍵盤のレーンにかぶる
 */
const DEFAULT_BGA: Record<ProfileId, Rect> = {
  "1p-stream": { x: 1160, y: 182, w: 560, h: 420 },
  "1p-standard": { x: 741, y: 180, w: 570, h: 430 },
  "2p-standard": { x: 614, y: 182, w: 566, h: 424 },
};

/** 曲の動画（BGA）の枠。見つからなければ、プレーサイドの配置ごとの既定の位置 */
export const bgaOf = (scan: ScanResult): Rect => scan.layout.bga ?? DEFAULT_BGA[scan.layout.profile];

/** 曲が終わってから、まとめを出し始めるまで */
const END_MARGIN_MS = 1500;

/** 動画に重ねて描くための材料を作る */
export function buildScene(
  result: PlaybackResult,
  scan: ScanResult,
  options: ExportOptions,
  labels: OverlayLabels,
): Scene {
  const { chart, analysis: a, mapping: m } = result;
  const lane = (n: (typeof chart.notes)[number]) => noteScreenLane(n, m);
  // 譜面の位置 → 判定ラインに届く映像の時刻（BPM が変わる曲もあるので、位置からその都度求める）
  const hitAt = (abs: number) => posToMs(chart.tempo, abs - m.judgeLead) + a.offsetMs;
  // 判定の無いノーツ（ゲームが判定を出さなかったもの）には印を付けない
  const notes: SceneNote[] = chart.notes.flatMap((n) => {
    const j = a.judged.get(n.index);
    if (!j) return [];
    return {
      index: n.index,
      lane: lane(n),
      laneKnown: laneKnown(n, m),
      origLane: n.lane,
      measure: n.measure,
      pos: n.pos,
      hitMs: judgeLineTime(n, a.offsetMs, m, chart.tempo),
      hitPos: n.abs - m.judgeLead,
      judgedMs: j.videoMs,
      judge: j.judge,
      timing: j.timing,
      ambiguous: j.group.length > 0,
      deltaMs: j.deltaMs,
    };
  });

  const order = Object.keys(chart.measureLens).map(Number).sort((x, y) => x - y);
  const measures: SceneMeasure[] = order.map((n, i) => {
    const next = order[i + 1];
    const start = msToPos(chart.tempo, chart.measureMs[n]!);
    const end = next !== undefined ? hitAt(msToPos(chart.tempo, chart.measureMs[next]!)) : hitAt(chart.notes[chart.notes.length - 1]?.abs ?? start) + 500;
    return { n, startMs: hitAt(start), endMs: end, notes: 0, gr: 0, gd: 0, bd: 0, poor: 0, fast: 0, slow: 0 };
  });
  const byN = new Map(measures.map((x) => [x.n, x]));
  for (const n of notes) {
    const x = byN.get(n.measure);
    if (!x) continue;
    x.notes++;
    if (n.judge !== "pg") x[n.judge]++;
    if (n.timing === "fast") x.fast++;
    if (n.timing === "slow") x.slow++;
  }

  const last = notes[notes.length - 1];
  return {
    tempo: chart.tempo,
    offsetMs: a.offsetMs,
    speeds: m.speeds,
    judgeLineY: m.judgeLineY,
    laneTopY: scan.layout.laneTopY,
    notes,
    marks: notes.filter((n) => wanted(n, options.marks)).sort((x, y) => x.hitMs - y.hitMs),
    measures: measures.filter((x) => x.n >= 1),
    counts: toCountFrames(scan.panels, scan.frameMs).map((f) => ({ ms: f.ms, c: f.counts })),
    emptyPoorMs: a.emptyPoor.map((f) => scan.frameMs[f]!),
    endMs: (last?.hitMs ?? 0) + END_MARGIN_MS,
    lanes: summarize(chart, a, (n) => knownScreenLane(n, m), keepsLaneOrder(m)).played,
    elements: mainElements(chart, keepsLaneOrder(m), 5).map((x) => ({ label: ELEMENT_LABELS[x.element], notes: new Set(x.notes.map((n) => n.index)) })),
    labels,
    layers: options.layers,
    showTiming: options.marks.timing,
    transform: scan.layout.transform,
    bga: bgaOf(scan),
    statsRect: options.statsRect ?? autoStatsRect(bgaOf(scan)),
    profile: scan.layout.profile,
    perm: m.noteLanes ? null : m.perm,
  };
}

/** ハンドクラップを鳴らす時刻（ノーツが判定ラインに届く時刻）。皿と鍵盤で音を変える */
export function planClaps(scene: Scene): Clap[] {
  return scene.notes.map((n) => ({ ms: n.hitMs, kind: n.origLane === 0 ? ("scratch" as const) : ("key" as const) }));
}
