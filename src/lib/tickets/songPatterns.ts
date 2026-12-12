import { parseChart, type Chart, type Difficulty } from "@bpim/textage";
import { extractPresses, rankPatterns, type Ranking } from "@bpim/lane-ticket";
import { analyzeChart, type ElementId } from "@bpim/chart-detect";
import { FOCUS_SLOTS, patternFocuses } from "./patternFocus";

/** songPatterns の 1 行。1P の並びとしての点・順位（2P は並びを左右逆にした行を引く） */
export interface SongPatternRow {
  songId: number;
  pattern: string;
  score: number;
  patternRank: number;
  topRatio: number;
  z: number;
  /** 重視する要素（slot 1〜3）ごとの順位・topRatio。その slot がなければ null */
  focusRank1: number | null;
  focusTopRatio1: number | null;
  focusRank2: number | null;
  focusTopRatio2: number | null;
  focusRank3: number | null;
  focusTopRatio3: number | null;
}

/** songPatternFocus の 1 行。slot 1 がいちばん強い要素 */
export interface SongPatternFocusRow {
  songId: number;
  slot: number;
  element: ElementId;
  /** 要素の強さが、系統の違う要素でいちばん強いものをどれだけ上回るか（patternFocus の marginOf） */
  margin: number;
}

export type RankedChart =
  | { ok: true; rows: SongPatternRow[]; focus: SongPatternFocusRow[]; gachiRatio: number }
  | { ok: false; reason: string };

const DIFFICULTIES: readonly Difficulty[] = ["BEGINNER", "NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA"];

/**
 * textage の譜面ページから、5040 通りの並びすべての点と順位を作る。譜面全体で見た順位と、
 * 譜面の主な要素（最大 3 つ）それぞれを重視した順位を作る。
 * ノーツ数が楽曲マスタと合わない譜面（別の譜面を読んでいる恐れがある）は行を作らない
 */
export function rankChartPatterns(
  html: string,
  song: { songId: number; difficulty: string; notes: number },
): RankedChart {
  const parsed = parseSongChart(html, song);
  if (!parsed.ok) return parsed;
  const { chart } = parsed;
  const presses = extractPresses(chart);
  const ranking = rankPatterns(presses);
  const focuses = patternFocuses(chart);
  const byFocus = focuses.map((f) => byPattern(rankPatterns(presses, { focus: { notes: f.notes } })));
  const slot = (k: number, pattern: string) => byFocus[k]?.get(pattern) ?? null;
  return {
    ok: true,
    rows: ranking.patterns.map((p) => ({
      songId: song.songId,
      pattern: p.pattern,
      score: p.score,
      patternRank: p.rank,
      topRatio: p.topRatio,
      z: p.z,
      focusRank1: slot(0, p.pattern)?.rank ?? null,
      focusTopRatio1: slot(0, p.pattern)?.topRatio ?? null,
      focusRank2: slot(1, p.pattern)?.rank ?? null,
      focusTopRatio2: slot(1, p.pattern)?.topRatio ?? null,
      focusRank3: slot(2, p.pattern)?.rank ?? null,
      focusTopRatio3: slot(2, p.pattern)?.topRatio ?? null,
    })),
    focus: focuses.slice(0, FOCUS_SLOTS).map((f, i) => ({ songId: song.songId, slot: i + 1, element: f.element, margin: f.margin })),
    gachiRatio: gachiRatio(chart),
  };
}

/** 鍵盤のノーツ（CN の終点を除く）のうち、ガチ押しのノーツの割合。S-RANDOM をすすめるかを決める */
export function gachiRatio(chart: Chart): number {
  const tails = new Set(chart.holds.map((h) => h.tail));
  const keys = chart.notes.filter((n) => n.lane >= 1 && n.lane <= 7 && !tails.has(n.index));
  if (keys.length === 0) return 0;
  const gachi = new Set(analyzeChart(chart).notes.gachi ?? []);
  return keys.filter((n) => gachi.has(n.index)).length / keys.length;
}

/** textage の譜面ページを読む。ノーツ数が楽曲マスタと合わない譜面（別の譜面を読んでいる恐れがある）は読まない */
export function parseSongChart(
  html: string,
  song: { difficulty: string; notes: number },
): { ok: true; chart: Chart } | { ok: false; reason: string } {
  const difficulty = DIFFICULTIES.find((d) => d === song.difficulty);
  if (!difficulty) return { ok: false, reason: `unknown difficulty ${song.difficulty}` };
  const chart = parseChart(html, difficulty);
  if (chart.notes.length !== song.notes) {
    return { ok: false, reason: `notes ${chart.notes.length} (textage) != ${song.notes} (songs)` };
  }
  return { ok: true, chart };
}

/** 2P で使う並びに対応する、songPatterns の行の並び（左右逆）。2P は皿が右にあるので 1P の左右反転で測る */
export function patternForLookup(pattern: string, side: "1P" | "2P"): string {
  return side === "2P" ? [...pattern].reverse().join("") : pattern;
}

const byPattern = (r: Ranking) => new Map(r.patterns.map((p) => [p.pattern, { rank: p.rank, topRatio: p.topRatio }]));
