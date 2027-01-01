import type { ChartMark } from "@/utils/songs/chartMarks";

const HARD_SPOTS = 2;
/** 隣り合う難所をまとめるときの長さの上限（小節） */
const HARD_MAX = 4;
/** 判別箇所は、流れの中で見られるように手前のこの小節数から囲む */
const LEAD_IN = 2;

interface GuideSources {
  /** 片手に寄るかで見分けられる同時押し（よく効く順） */
  chords: readonly { measure: number; lanes: readonly number[] }[];
  /** 当たりを左右する鍵盤が最初に見える小節（chords がないときに使う） */
  landmarks: readonly { measure: number; reveals: readonly { lane: number }[] }[];
  /** 差がつく小節（差の大きい順） */
  decisive: readonly { measures: readonly number[]; pairs: readonly { lanes: readonly number[] }[] }[];
}

/** 譜面ページで目立たせる判別箇所と難所を選ぶ */
export function guideMarks({ chords, landmarks, decisive }: GuideSources): ChartMark[] {
  const spot = chords[0] ?? landmarks.map((l) => ({ measure: l.measure, lanes: l.reveals.map((r) => r.lane) }))[0];
  const check: ChartMark[] = spot ? [{ kind: "check", from: Math.max(1, spot.measure - LEAD_IN), to: spot.measure, keys: [...spot.lanes].sort((a, b) => a - b) }] : [];
  const hard: ChartMark[] = [];
  for (const { measures, pairs } of decisive) {
    const from = measures[0]!;
    const to = measures.includes(from + 1) ? from + 1 : from;
    const near = hard.findIndex((h) => from <= h.to + 1 && to >= h.from - 1);
    if (near >= 0) {
      // 続いた所は 1 つの難所として見せる。鍵盤は差の大きいほうのものを残す
      const joined = { ...hard[near]!, from: Math.min(hard[near]!.from, from), to: Math.max(hard[near]!.to, to) };
      if (joined.to - joined.from < HARD_MAX) hard[near] = joined;
    } else if (hard.length < HARD_SPOTS) {
      hard.push({ kind: "hard", from, to, keys: pairs[0]?.lanes ?? [] });
    }
  }
  return [...check, ...hard.sort((a, b) => a.from - b.from)];
}
