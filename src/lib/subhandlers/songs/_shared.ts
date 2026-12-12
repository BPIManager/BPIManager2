import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { songElementsRepo } from "@/lib/db/aggregates/songElements";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import type { ComputedRanking, PatternFocusOption, PatternFocusSlot } from "@/lib/db/domains/songPatterns";
import { rankWithElement } from "@/lib/tickets/focusRanking";
import { focusOrder, prefersFocus } from "@/lib/tickets/patternFocus";
import { latestVersion, IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import type { IIDXVersion } from "@/types/iidx/version";
import type { HandlerResult } from "@/types/api";
import { PATTERN_FILTERS, type PatternFilter } from "@/types/songs/playOptions";

/**
 * songs 全般（`/songs/**`、ユーザースコープ外）の subhandler 共通型・ヘルパー。
 * 認証は `resolveOptionalUid`（任意）。
 */
export interface HandleOutcome<T> {
  result: HandlerResult<T>;
  targetUserId: string;
  viewerId: string | null;
  /** v1 の成功ステータス（201/204 等）を維持するため */
  successStatus?: number;
}

export function num(raw: unknown): number | null {
  if (typeof raw !== "string") return null;
  const n = parseInt(raw, 10);
  return isNaN(n) ? null : n;
}
export function resolveVersion(raw: unknown): string {
  const v = String(raw ?? "");
  return (IIDX_VERSIONS as readonly string[]).includes(v) ? v : latestVersion;
}

export type { IIDXVersion };

/** 当たり譜面の順位で重視するもの。保存した slot（0 = 譜面全体）か、要素か、譜面ごとの既定（defaultSlot） */
export type PatternFocusParam = { slot: PatternFocusSlot } | { element: ElementId } | { auto: true };

/** focus の値（"0"〜"3" か要素の id）。省略時は譜面ごとの既定。不正な値は null */
export function focusOf(raw: unknown): PatternFocusParam | null {
  if (raw === undefined) return { auto: true };
  if (raw === "0" || raw === "1" || raw === "2" || raw === "3") return { slot: Number(raw) as PatternFocusSlot };
  return typeof raw === "string" && Object.hasOwn(ELEMENT_LABELS, raw) ? { element: raw as ElementId } : null;
}

/** 当たり譜面の絞り込み（option の値）。省略時は絞らない。不正な値は null */
export function filterOf(raw: unknown): PatternFilter | null {
  if (raw === undefined) return "random";
  return (PATTERN_FILTERS as readonly unknown[]).includes(raw) ? (raw as PatternFilter) : null;
}

/** 譜面ごとに先に出す順位。いちばん強い要素が抜けていれば slot 1、まんべんなく強い譜面は譜面全体（0） */
export function defaultSlot(options: PatternFocusOption[]): PatternFocusSlot {
  const first = options.find((o) => o.slot === 1);
  return first && prefersFocus(first) ? 1 : 0;
}

/**
 * 重視するものの順位の引き方。保存した slot の要素ならその slot、それ以外の要素は譜面ページから計算した順位。
 * 計算できない譜面（譜面ページがない等）は null
 */
export async function resolveFocus(
  songId: number,
  focus: PatternFocusParam,
  options: PatternFocusOption[],
): Promise<{ slot: PatternFocusSlot } | { ranking: ComputedRanking } | null> {
  if ("auto" in focus) return { slot: defaultSlot(options) };
  if ("slot" in focus) return focus;
  const saved = options.find((o) => o.element === focus.element);
  if (saved) return { slot: saved.slot as PatternFocusSlot };
  const song = await songMasterRepo.getSongById(songId);
  if (!song?.textage) return null;
  const ranking = await rankWithElement({ songId, difficulty: song.difficulty, notes: Number(song.notes), textage: song.textage }, focus.element);
  return ranking && { ranking };
}

/** 保存した slot 以外に重視できる要素（譜面にある要素を、主な要素を選ぶときと同じ順に） */
export async function otherFocusOptions(songId: number, options: PatternFocusOption[]): Promise<ElementId[]> {
  const elements = await songElementsRepo.getElements(songId);
  return elements
    .filter((e) => !options.some((o) => o.element === e.element))
    .sort((a, b) => focusOrder(b) - focusOrder(a))
    .map((e) => e.element);
}
