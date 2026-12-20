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

/** 譜面のノーツ数より判定が少なくても読む上限。ゲームが判定を出さないノーツがまれにある（TRIUMPH SPA で 1724 ノーツに 1723 判定） */
export const MAX_UNJUDGED = 2;

/** 終点（離す所）のノーツの index。レガシーノート（CN を始点だけの 1 ノーツにする設定）では判定されない */
export function holdTails(chart: Chart): Set<number> {
  return new Set(chart.holds.flatMap((h) => (h.tail === null ? [] : [h.tail])));
}

/** レガシーノートで遊んだときに判定される数（終点を除いたノーツ数） */
export function legacyNoteCount(chart: Chart): number {
  return chart.notes.length - holdTails(chart).size;
}

/** ノーツが、叩いた判定・見逃し・判定なし のどれに当たるか */
export type NoteKind = "hit" | "miss" | "none";

const KIND: NoteKind[] = ["hit", "miss", "none"];

/**
 * どのノーツが見逃し（と判定なし）だったかを選ぶ。叩いた判定も見逃しも、それぞれ譜面の順に出るので、
 * k 番目の叩いた判定 ↔ 叩いた k 番目のノーツ、j 番目の見逃し ↔ j 番目の見逃しノーツ、と対応させ、
 * 時刻のずれの合計が最小になる選び方を動的計画法で求める。判定なしは、判定の数がノーツ数に足りない分だけ選ぶ
 */
export function chooseKinds(notes: Note[], ev: Events, offset: number): NoteKind[] {
  const n = notes.length;
  const m = ev.misses.length;
  const k = n - m - ev.hits.length;
  const W = m + 1;
  const S = k + 1;
  const at = (i: number, s: number, j: number) => (i * S + s) * W + j;
  // 戻り道（back）は全ノーツ分を持つが、ずれの合計は今のノーツと次のノーツの 2 行分だけ持てばよい
  let cost = new Float64Array(S * W).fill(Infinity);
  let next = new Float64Array(S * W);
  const back = new Uint8Array((n + 1) * S * W);
  cost[0] = 0;
  for (let i = 0; i < n; i++) {
    next.fill(Infinity);
    const relax = (s: number, j: number, v: number, kind: number) => {
      if (v < next[s * W + j]!) {
        next[s * W + j] = v;
        back[at(i + 1, s, j)] = kind;
      }
    };
    const nt = notes[i]!.ms + offset;
    for (let s = 0; s <= Math.min(i, k); s++)
      for (let j = 0; j <= Math.min(i - s, m); j++) {
        const c = cost[s * W + j]!;
        if (c === Infinity) continue;
        const h = i - j - s;
        if (h < ev.hits.length) relax(s, j, c + Math.abs(ev.hits[h]!.ms - nt), 0);
        if (j < m) relax(s, j + 1, c + Math.abs(ev.misses[j]!.ms - nt - MISS_DELAY_MS), 1);
        if (s < k) relax(s + 1, j, c, 2);
      }
    [cost, next] = [next, cost];
  }
  const kinds = new Array<NoteKind>(n);
  let j = m;
  let s = k;
  for (let i = n; i > 0; i--) {
    const kind = KIND[back[at(i, s, j)]!]!;
    kinds[i - 1] = kind;
    if (kind === "miss") j--;
    else if (kind === "none") s--;
  }
  return kinds;
}

/**
 * 判定表の推移から、ノーツごとの判定を決める
 * @param frameMs 映像の 1 フレームの長さ（判定表が増えたフレームと、その前のフレームの間に押している）
 */
export function analyze(chart: Chart, frames: CountFrame[], frameMs: number): Analysis {
  const ev = toEvents(frames);
  const total = ev.hits.length + ev.misses.length;
  const unjudged = chart.notes.length - total;
  // 通常の数え方で合わなければ、レガシーノート（CN の終点を判定しない）として読む
  const tails = unjudged > MAX_UNJUDGED ? holdTails(chart) : new Set<number>();
  const target = chart.notes.filter((n) => !tails.has(n.index));
  if (unjudged < 0 || target.length - total < 0 || target.length - total > MAX_UNJUDGED)
    throw analysisError("noteCountMismatch", `${total}/${chart.notes.length}`);
  // N 番目の判定は、終点を除いた N 番目のノーツに対応する（終点を含めると、曲が進むほど時刻がずれる）
  const roughOffset = estimateOffset(target, frames);
  const targetKinds = chooseKinds(target, ev, roughOffset);
  let t = 0;
  const kinds = chart.notes.map((n): NoteKind => (tails.has(n.index) ? "none" : targetKinds[t++]!));
  // 判定なしのノーツは judged に入れない
  const notes = chart.notes.filter((_, i) => kinds[i] !== "none");
  const judged = new Map<number, JudgedNote>();
  let h = 0;
  let m = 0;
  chart.notes.forEach((note, i) => {
    if (kinds[i] === "none") return;
    const miss = kinds[i] === "miss";
    const e = miss ? ev.misses[m++]! : ev.hits[h++]!;
    const judge = miss ? "poor" : (e as (typeof ev.hits)[number]).judge;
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
