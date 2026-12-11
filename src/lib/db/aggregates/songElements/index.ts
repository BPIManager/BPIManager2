import { db } from "@/lib/db";
import { parseSections } from "@/lib/db/domains/chartElements";
import { PRACTICE_MIN_STRENGTH } from "@/constants/iidx/practice";
import type { PracticeSong } from "@/types/songs/practice";
import type { ElementId } from "@bpim/chart-detect";

interface PracticeQuery {
  element: ElementId;
  levels: readonly number[];
  limit: number;
  /** 強さの上限 */
  maxStrength?: number;
}

/** 楽曲マスタと、譜面の要素の強さ（chartElements）を合わせて読むリポジトリ */
class SongElementsAggregateRepository {
  /**
   * 指定した要素が強い順の譜面。chartElements を強さの索引で絞りながら allSongs と結合するため、直接クエリを書く。
   * 楽曲ページは songs の songId で開くので、曲名と難易度から引き当てる。
   */
  async getPracticeSongs({ element, levels, limit, maxStrength }: PracticeQuery): Promise<PracticeSong[]> {
    const rows = await db
      .selectFrom("chartElements as ce")
      .innerJoin("allSongs as a", "a.songId", "ce.songId")
      .select(["a.songId", "a.title", "a.difficulty", "a.difficultyLevel", "a.notes", "a.bpm", "a.textage", "ce.strength", "ce.share", "ce.isMain", "ce.sections"])
      .select((eb) =>
        eb
          .selectFrom("songs as s")
          .select((sb) => sb.fn.min("s.songId").as("id"))
          .whereRef("s.title", "=", "a.title")
          .whereRef("s.difficulty", "=", "a.difficulty")
          .where("s.deletedAt", "is", null)
          .as("bpiSongId"),
      )
      .where("ce.element", "=", element)
      .where("ce.strength", ">=", PRACTICE_MIN_STRENGTH)
      .$if(maxStrength !== undefined, (qb) => qb.where("ce.strength", "<=", maxStrength!))
      .where("a.difficultyLevel", "in", [...levels])
      .where("a.deletedAt", "is", null)
      .where("a.isInfinitasOnly", "=", 0)
      .orderBy("ce.strength", "desc")
      .orderBy("ce.share", "desc")
      .orderBy("a.songId")
      .limit(limit)
      .execute();
    return rows.map((r) => ({ ...r, bpiSongId: r.bpiSongId === null ? null : Number(r.bpiSongId), isMain: r.isMain === 1, sections: parseSections(r.sections) }));
  }

  /** 1 譜面の要素（平均が強い順）。songs の songId から、曲名と難易度で allSongs の譜面を引き当てる */
  async getElements(songId: number) {
    const rows = await db
      .selectFrom("songs as s")
      .innerJoin("allSongs as a", (join) => join.onRef("a.title", "=", "s.title").onRef("a.difficulty", "=", "s.difficulty"))
      .innerJoin("chartElements as ce", "ce.songId", "a.songId")
      .select(["ce.element", "ce.strength", "ce.average", "ce.share", "ce.isMain", "ce.sections"])
      .where("s.songId", "=", songId)
      .where("a.deletedAt", "is", null)
      .orderBy("ce.average", "desc")
      .execute();
    return rows.map((r) => ({ ...r, element: r.element as ElementId, isMain: r.isMain === 1, sections: parseSections(r.sections) }));
  }
}

export const songElementsRepo = new SongElementsAggregateRepository();
