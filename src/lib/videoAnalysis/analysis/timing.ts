import type { Judge, Timing } from "@/types/videoAnalysis/domain";

/**
 * 判定ごとのずれの幅（ms。ゲームの 1 フレーム = 1/60 秒を単位にした、よく言われている値）。
 * PGREAT は ±1 フレーム、GREAT は ±2 フレーム、GOOD は ±7 フレームまで
 */
const PG_MS = 1000 / 60;
const GR_MS = 2000 / 60;
const GD_MS = 7000 / 60;

type Range = [number, number];

/**
 * 判定と FAST/SLOW から分かる、押した時刻のずれの範囲（ms。負 = FAST）。分からなければ null。
 * FAST/SLOW が決まらない GREAT・GOOD（同時押しで混ざったとき）は、早い側と遅い側の 2 つの範囲になる（真ん中の PGREAT の範囲は含まない）
 */
export function judgeWindow(judge: Judge, timing: Timing | null): Range[] | null {
  if (judge === "pg") return [[-PG_MS, PG_MS]];
  const edge = judge === "gr" ? [PG_MS, GR_MS] : judge === "gd" ? [GR_MS, GD_MS] : null;
  if (!edge) return null;
  const fast: Range = [-edge[1]!, -edge[0]!];
  const slow: Range = [edge[0]!, edge[1]!];
  if (timing === "fast") return [fast];
  if (timing === "slow") return [slow];
  return [fast, slow];
}

/**
 * 1 ノーツの手がかり。判定表が増えたのは、押してから映像の 1 フレームの間のどこか。
 * shown = 判定表が増えたフレームの時刻 - ノーツの時刻（映像との時差は引いていない）
 */
export type TimingClue = { shown: number; window: Range[] | null };

/** 時差 offset のとき、押した時刻のずれがありうる範囲（映像の 1 フレームの幅） */
const observed = (c: TimingClue, offset: number, frameMs: number): Range => [c.shown - offset - frameMs, c.shown - offset];

const overlaps = (a: Range, ranges: Range[]) => ranges.some((b) => a[0] <= b[1] && b[0] <= a[1]);

/** 探す範囲（初めの見積もりの前後 ms）と刻み */
const SEARCH_MS = 80;
const STEP_MS = 0.25;

/**
 * 映像と譜面の時差（判定表の更新の遅れを含む）を、判定の範囲と食い違うノーツが最も少なくなる値に合わせる。
 * 全ノーツの中央値で合わせると、プレイヤーの早い・遅いの癖まで 0 にしてしまうため、判定（PGREAT は ±1 フレーム、
 * GREAT の FAST は -2〜-1 フレーム …）を物差しにする。食い違いが最少の値が幅を持つときは、その真ん中にする
 * @param initial 初めの見積もり（中央値）
 * @param frameMs 映像の 1 フレームの長さ
 */
export function calibrateOffset(clues: TimingClue[], initial: number, frameMs: number): number {
  const usable = clues.filter((c) => c.window);
  if (!usable.length) return initial;
  let best = Infinity;
  let from = initial;
  let to = initial;
  for (let o = initial - SEARCH_MS; o <= initial + SEARCH_MS; o += STEP_MS) {
    let bad = 0;
    for (const c of usable) if (!overlaps(observed(c, o, frameMs), c.window!)) bad++;
    if (bad < best) {
      best = bad;
      from = to = o;
    } else if (bad === best && o - to <= STEP_MS * 1.5) to = o;
  }
  return (from + to) / 2;
}

/**
 * 押した時刻のずれの推定（ms）。映像の 1 フレームの幅と、判定の範囲が重なる所の真ん中。
 * 重ならない（読み取りのずれなど）ときは、判定の範囲のうち映像のフレームに近い端にする
 */
export function estimateDelta(c: TimingClue, offset: number, frameMs: number): number {
  const [lo, hi] = observed(c, offset, frameMs);
  if (!c.window) return (lo + hi) / 2;
  let best = 0;
  let bestGap = Infinity;
  for (const [wl, wh] of c.window) {
    const a = Math.max(lo, wl);
    const b = Math.min(hi, wh);
    if (a <= b) return (a + b) / 2;
    const gap = hi < wl ? wl - hi : lo - wh;
    if (gap < bestGap) {
      bestGap = gap;
      best = hi < wl ? wl : wh;
    }
  }
  return best;
}

export type DeltaWords = { approx: string };

/**
 * 推定のずれの表記（「約+3ms」）。映像のコマからの推定なので「約」を付ける。見逃し POOR は空
 * @param words approx は「約{ms}」の形
 */
export function formatDelta(judge: Judge, deltaMs: number, words: DeltaWords): string {
  if (judge === "poor") return "";
  const r = Math.round(deltaMs);
  return words.approx.replace("{ms}", `${r > 0 ? "+" : r < 0 ? "-" : "±"}${Math.abs(r)}ms`);
}
