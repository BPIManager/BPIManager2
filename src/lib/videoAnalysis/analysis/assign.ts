import type { Analysis, JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import type { CountFrame } from "@/types/videoAnalysis/judge";
import { judgedCount } from "@/lib/videoAnalysis/judge/counts";
import { toEvents, type Events } from "./events";
import { calibrateOffset, estimateDelta, judgeWindow, type TimingClue } from "./timing";
import { analysisError } from "@/lib/videoAnalysis/errors";

/** 見逃し POOR が出るまでの遅れの目安（ms）。判定窓を過ぎてから出る */
const MISS_DELAY_MS = 250;

/** N 個目の判定が出たフレームと、譜面の N 番目のノーツの時刻の差の中央値 */
export function estimateOffset(notes: Note[], frames: CountFrame[]): number {
  const diffs: number[] = [];
  let prev = 0;
  for (const { ms, counts } of frames) {
    const j = judgedCount(counts);
    if (j <= notes.length && j - prev > 0 && j - prev <= 3) diffs.push(ms - notes[j - 1]!.ms);
    prev = j;
  }
  if (diffs.length === 0) throw analysisError("noJudgeChange");
  diffs.sort((a, b) => a - b);
  return diffs[diffs.length >> 1]!;
}

/**
 * どのノーツが見逃しだったかを選ぶ。叩いた判定も見逃しも、それぞれ譜面の順に出るので、
 * k 番目の叩いた判定 ↔ 見逃しでない k 番目のノーツ、j 番目の見逃し ↔ j 番目の見逃しノーツ、と対応させ、
 * 時刻のずれの合計が最小になる選び方を動的計画法で求める
 * @returns ノーツごとに、見逃しなら true
 */
export function chooseMisses(notes: Note[], ev: Events, offset: number): boolean[] {
  const n = notes.length;
  const m = ev.misses.length;
  const W = m + 1;
  const cost = new Float64Array((n + 1) * W).fill(Infinity);
  const back = new Uint8Array((n + 1) * W);
  cost[0] = 0;
  for (let i = 0; i < n; i++) {
    const nt = notes[i]!.ms + offset;
    for (let j = 0; j <= Math.min(i, m); j++) {
      const c = cost[i * W + j]!;
      if (c === Infinity) continue;
      const h = i - j;
      if (h < ev.hits.length) {
        const v = c + Math.abs(ev.hits[h]!.ms - nt);
        if (v < cost[(i + 1) * W + j]!) {
          cost[(i + 1) * W + j] = v;
          back[(i + 1) * W + j] = 0;
        }
      }
      if (j < m) {
        const v = c + Math.abs(ev.misses[j]!.ms - nt - MISS_DELAY_MS);
        if (v < cost[(i + 1) * W + j + 1]!) {
          cost[(i + 1) * W + j + 1] = v;
          back[(i + 1) * W + j + 1] = 1;
        }
      }
    }
  }
  const missed = new Array<boolean>(n).fill(false);
  let j = m;
  for (let i = n; i > 0; i--) {
    missed[i - 1] = back[i * W + j] === 1;
    if (missed[i - 1]) j--;
  }
  return missed;
}

/**
 * 判定表の推移から、ノーツごとの判定を決める
 * @param frameMs 映像の 1 フレームの長さ（判定表が増えたフレームと、その前のフレームの間に押している）
 */
export function analyze(chart: Chart, frames: CountFrame[], frameMs: number): Analysis {
  const notes = chart.notes;
  const roughOffset = estimateOffset(notes, frames);
  const ev = toEvents(frames);
  if (ev.hits.length + ev.misses.length !== notes.length)
    throw analysisError("noteCountMismatch", `${ev.hits.length + ev.misses.length}/${notes.length}`);
  const missed = chooseMisses(notes, ev, roughOffset);
  const judged = new Map<number, JudgedNote>();
  let h = 0;
  let m = 0;
  notes.forEach((note, i) => {
    const e = missed[i] ? ev.misses[m++]! : ev.hits[h++]!;
    const judge = missed[i] ? "poor" : (e as (typeof ev.hits)[number]).judge;
    judged.set(note.index, { index: note.index, judge, frame: e.frame, videoMs: e.ms, deltaMs: 0, group: [], timing: null });
  });
  markGroups(notes, judged);
  markTiming(judged, ev.fastSlow);
  // 押した時刻のずれ: 判定（と FAST/SLOW）の範囲を物差しに時差を合わせ、映像のフレームの幅と判定の範囲が重なる所を取る
  const clues: TimingClue[] = notes.map((note) => {
    const j = judged.get(note.index)!;
    return { shown: j.videoMs - note.ms, window: judgeWindow(j.judge, j.timing) };
  });
  // 同じフレームで判定が混ざった同時押しは、どれがどの判定か決まらないので、時差を合わせるのには使わない
  const offsetMs = calibrateOffset(
    clues.filter((_, i) => judged.get(notes[i]!.index)!.group.length === 0),
    roughOffset,
    frameMs,
  );
  // 札には割り当てた判定を出すので、ずれもその判定の範囲で出す
  notes.forEach((note, i) => (judged.get(note.index)!.deltaMs = estimateDelta(clues[i]!, offsetMs, frameMs)));
  return { offsetMs, judged, emptyPoor: ev.emptyPoor, final: ev.final };
}

/** 同じフレームで判定された叩いたノーツに違う判定が混ざっていれば、どれがどれか決まらないので仲間として記録する */
function markGroups(notes: Note[], judged: Map<number, JudgedNote>) {
  const byFrame = new Map<number, number[]>();
  for (const note of notes) {
    const j = judged.get(note.index)!;
    if (j.judge === "poor") continue;
    const list = byFrame.get(j.frame) ?? [];
    list.push(note.index);
    byFrame.set(j.frame, list);
  }
  for (const idxs of byFrame.values())
    if (new Set(idxs.map((i) => judged.get(i)!.judge)).size > 1) for (const i of idxs) judged.get(i)!.group = idxs;
}

/** FAST/SLOW は GR と GD のときだけ増える。同じフレームの GR/GD に、そのフレームの増分を割り当てる */
function markTiming(judged: Map<number, JudgedNote>, fastSlow: Map<number, [number, number]>) {
  for (const j of judged.values()) {
    if (j.judge !== "gr" && j.judge !== "gd") continue;
    const [f, s] = fastSlow.get(j.frame) ?? [0, 0];
    j.timing = f && !s ? "fast" : s && !f ? "slow" : "?";
  }
}
