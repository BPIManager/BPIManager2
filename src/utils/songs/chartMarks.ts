import { isTicket, type PlaySide } from "@/utils/songs/laneLayout";

/** check = 当たりかどうかを見分ける所、hard = 当たりだと楽になる難所 */
export const CHART_MARK_KINDS = ["check", "hard"] as const;
export type ChartMarkKind = (typeof CHART_MARK_KINDS)[number];

/** 譜面の上で目立たせる所。keys は正規での鍵盤番号 */
export interface ChartMark {
  kind: ChartMarkKind;
  from: number;
  to: number;
  keys: readonly number[];
}

/** 譜面ページで見せる当たり配置（1P の並び）と、目立たせる所 */
export interface ChartGuide {
  pattern: string;
  /** リンクを作ったときのサイド。見る人がサイドを選んだことがなければ使う */
  side?: PlaySide;
  marks: readonly ChartMark[];
}

const MAX_MARKS = 6;

/** 譜面ページへのパス。mark は「種類.小節-小節.鍵盤」（例: check.10-12.147）で、目立たせる所の数だけ並べる */
export function chartGuidePath(songId: number, { pattern, side, marks }: ChartGuide): string {
  const query = new URLSearchParams({ pattern, ...(side && { side }) });
  for (const { kind, from, to, keys } of marks) query.append("mark", `${kind}.${from}-${to}.${keys.join("")}`);
  return `/songs/${songId}/chart?${query}`;
}

type Query = Partial<Record<string, string | string[]>>;

/** 譜面ページの URL から読む。読めない指定は捨て、配置がなければ null */
export function parseChartGuide({ pattern, side, mark }: Query): ChartGuide | null {
  if (typeof pattern !== "string" || !isTicket(pattern)) return null;
  const marks = [mark ?? []].flat().flatMap((text): ChartMark[] => {
    const found = /^(check|hard)\.(\d{1,3})-(\d{1,3})\.([1-7]{0,7})$/.exec(text);
    if (!found) return [];
    const [from, to] = [Number(found[2]), Number(found[3])];
    if (from < 1 || to < from) return [];
    return [{ kind: found[1] as ChartMarkKind, from, to, keys: [...new Set([...found[4]!].map(Number))] }];
  });
  return { pattern, ...((side === "1P" || side === "2P") && { side }), marks: marks.slice(0, MAX_MARKS) };
}

/** 開いたときに見せる小節。判別箇所は手前の小節から含むので、最後の小節が見る所になる */
export const markMeasure = ({ kind, from, to }: ChartMark): number => (kind === "check" ? to : from);

/**
 * 見るべき鍵盤がすべて入った同時押しと、その鍵盤だけでできた同時押し（1・4・7 なら 1+4 や 4+7）を選ぶ。
 * どちらもなければ、その鍵盤のノーツすべてを選ぶ
 * @param chords 範囲の中の同時押し（0 = 皿）
 */
export function chordPicker<T extends { lanes: readonly number[] }>(chords: readonly T[], keys: readonly number[]): (chord: T, lane: number) => boolean {
  const keysOf = (c: T) => c.lanes.filter((l) => l !== 0);
  const picked = new Set(chords.filter((c) => keys.every((l) => c.lanes.includes(l)) || (keysOf(c).length >= 2 && keysOf(c).every((l) => keys.includes(l)))));
  return (chord, lane) => keys.includes(lane) && (picked.size === 0 || picked.has(chord));
}

interface MarkableNote {
  index: number;
  measure: number;
  pos: number;
  lane: number;
}

/**
 * 目立たせるノーツの番号 → その所の種類
 * @param notes 押すノーツ（pressedNotes で CN の終点を除いたもの）
 */
export function markedNotes(notes: readonly MarkableNote[], marks: readonly ChartMark[]): Map<number, ChartMarkKind> {
  const out = new Map<number, ChartMarkKind>();
  for (const { kind, from, to, keys } of marks) {
    const chords = new Map<string, { lanes: number[]; notes: MarkableNote[] }>();
    for (const n of notes) {
      if (n.measure < from || n.measure > to) continue;
      const key = `${n.measure}-${n.pos}`;
      const chord = chords.get(key) ?? { lanes: [], notes: [] };
      chord.lanes.push(n.lane);
      chord.notes.push(n);
      chords.set(key, chord);
    }
    const isPicked = chordPicker([...chords.values()], keys);
    for (const chord of chords.values()) for (const n of chord.notes) if (isPicked(chord, n.lane)) out.set(n.index, kind);
  }
  return out;
}
