import type { TextageSong } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import { parseLevelTable, parseTitleTable, songPath } from "./titles";
import { analysisError } from "@/lib/videoAnalysis/errors";

/** textage は CORS を許可していないので、同じオリジンの中継（next.config.ts の /textage の rewrites）から取る */
const BASE = "/textage/";
export const TEXTAGE_ORIGIN = "https://textage.cc/";

async function getSjis(path: string): Promise<string> {
  const res = await fetch(BASE + path);
  if (!res.ok) throw analysisError("textageFetch", res.status);
  return new TextDecoder("shift_jis").decode(await res.arrayBuffer());
}

let titles: Promise<TextageSong[]> | null = null;

/** 曲一覧。1 回だけ取る */
export function fetchTitles(): Promise<TextageSong[]> {
  titles ??= getSjis("score/titletbl.js").then(parseTitleTable);
  titles.catch(() => (titles = null));
  return titles;
}

let levels: Promise<Map<string, Partial<Record<Difficulty, number>>>> | null = null;

/** 譜面ごとのレベル。1 回だけ取る */
export function fetchLevels(): Promise<Map<string, Partial<Record<Difficulty, number>>>> {
  levels ??= getSjis("score/actbl.js").then(parseLevelTable);
  levels.catch(() => (levels = null));
  return levels;
}

export const fetchChartPage = (song: TextageSong): Promise<string> => getSjis(songPath(song));
