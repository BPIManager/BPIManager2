import type { ChartRef } from "@/types/videoAnalysis/chart";
import { DIFFICULTY_CODE } from "./parse";
import { songPath } from "./titles";
import { TEXTAGE_ORIGIN } from "./fetch";

/** textage の譜面の URL。perm（画面の 1〜7 に来る譜面のレーン）があれば、その配置で開く */
export function chartUrl(ref: ChartRef, perm: number[] | null): string {
  const level = ref.level.toString(16).toUpperCase();
  const base = `${TEXTAGE_ORIGIN}${songPath(ref.song)}?1${DIFFICULTY_CODE[ref.difficulty]}${level}00`;
  const isDefault = !perm || perm.every((c, i) => c === i + 1);
  return isDefault ? base : `${base}R0${perm.join("")}01234567`;
}
