import { db } from "@/lib/db";
import type { ElementSummary, Section } from "@bpim/chart-detect";

/** 保存する強い区間の数 */
const MAX_SECTIONS = 5;

/** JSON 列を読む。MariaDB では JSON が文字列のまま返る */
export const parseSections = (raw: Section[] | string): Section[] => (typeof raw === "string" ? (JSON.parse(raw) as Section[]) : raw);

/** 解析結果を、保存する行にする。要素がない（強さ 0 の）ものは保存しない */
export const toChartElementRows = (songId: number, summary: ElementSummary[], detectVersion: number) =>
  summary
    .filter((s) => s.strength > 0)
    .map((s) => ({
      songId,
      element: s.element,
      strength: s.strength,
      average: s.average,
      share: s.share,
      scale: s.scale,
      isMain: s.main ? 1 : 0,
      sections: JSON.stringify(s.sections.slice(0, MAX_SECTIONS)),
      detectVersion,
    }));

/** `chartElements` テーブル（譜面の要素の強さ）を所有するリポジトリ。songId は allSongs のもの */
class ChartElementsRepository {
  /** 指定した版で解析済みの songId */
  async getAnalyzedSongIds(detectVersion: number): Promise<Set<number>> {
    const rows = await db.selectFrom("chartElements").select("songId").distinct().where("detectVersion", "=", detectVersion).execute();
    return new Set(rows.map((r) => r.songId));
  }

  /** 解析済みの全譜面の要素の値（強い区間は含まない） */
  async getAllValues() {
    return await db.selectFrom("chartElements").select(["songId", "element", "strength", "average", "share", "scale", "isMain"]).execute();
  }

  /** 1 譜面の要素を入れ替える */
  async replaceForSong(songId: number, summary: ElementSummary[], detectVersion: number): Promise<void> {
    const rows = toChartElementRows(songId, summary, detectVersion);
    await db.transaction().execute(async (trx) => {
      await trx.deleteFrom("chartElements").where("songId", "=", songId).execute();
      if (rows.length > 0) await trx.insertInto("chartElements").values(rows).execute();
    });
  }
}

export const chartElementsRepo = new ChartElementsRepository();
