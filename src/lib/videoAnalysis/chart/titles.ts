import type { TextageSong } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";

/**
 * textage の曲一覧（score/titletbl.js）を、実行せずに読む。1 行 1 曲で
 * 'タグ':[版, ID, オプション, "ジャンル", "アーティスト", "曲名"(, "副題")],
 */
export function parseTitleTable(js: string): TextageSong[] {
  const songs: TextageSong[] = [];
  const noComments = js.replace(/\/\*[\s\S]*?\*\//g, "");
  const re = /'([^']+)'\s*:\s*\[\s*(\d+)\s*,\s*\d+\s*,\s*\d+\s*,((?:\s*"(?:[^"\\]|\\.)*"\s*,?)+)\]/g;
  for (const m of noComments.matchAll(re)) {
    const strs = [...m[3]!.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((s) => s[1]!.replace(/<[^>]+>/g, ""));
    songs.push({ tag: m[1]!, version: Number(m[2]), genre: strs[0] ?? "", artist: strs[1] ?? "", title: strs[2] ?? "", subtitle: strs[3] ?? "" });
  }
  return songs;
}

/** 曲の譜面ページの、textage 上のパス */
export const songPath = (song: TextageSong): string => `score/${song.version}/${song.tag}.html`;

/** actbl.js の難易度の並び（先頭の 1 つの後ろに [レベル, 印] の組が SBo SB SN SH SA SX … の順で並ぶ） */
const LEVEL_INDEX: Record<Difficulty, number> = { BEGINNER: 3, NORMAL: 5, HYPER: 7, ANOTHER: 9, LEGGENDARIA: 11 };

/**
 * textage のレベル表（score/actbl.js）を、実行せずに読む。タグ → 難易度 → レベル（無い譜面は入れない）。
 * 値は 16 進の 1 文字（A = 10 … F = 15）
 */
export function parseLevelTable(js: string): Map<string, Partial<Record<Difficulty, number>>> {
  const out = new Map<string, Partial<Record<Difficulty, number>>>();
  const noComments = js.replace(/\/\/.*$/gm, "");
  for (const m of noComments.matchAll(/'([^']+)'\s*:\s*\[([^\]]*)\]/g)) {
    const v = m[2]!.split(",").map((x) => parseInt(x.trim(), 16));
    const levels: Partial<Record<Difficulty, number>> = {};
    for (const [d, i] of Object.entries(LEVEL_INDEX) as [Difficulty, number][]) {
      const lv = v[i];
      if (lv && lv > 0 && lv <= 12) levels[d] = lv;
    }
    out.set(m[1]!, levels);
  }
  return out;
}
