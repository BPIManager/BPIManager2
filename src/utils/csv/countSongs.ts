import { parseAnyCsv } from "./parse";

/** 取り込まれる曲数と譜面数（スコアのある譜面だけ）。読み取れなければ null */
export const countCsvSongs = (
  csv: string,
): { songs: number; charts: number } | null => {
  try {
    const rows = parseAnyCsv(csv);
    return {
      songs: new Set(rows.map((row) => row.title)).size,
      charts: rows.length,
    };
  } catch {
    return null;
  }
};
