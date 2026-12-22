import { db } from "@/lib/db";

/** `songOptionBreakdowns` テーブル（オプションで決まる並びの点の内訳）を読むリポジトリ。書き込みは songPatterns の作り直しで行う */
class SongOptionBreakdownsRepository {
  async getAll() {
    return await db.selectFrom("songOptionBreakdowns").selectAll().execute();
  }
}

export const songOptionBreakdownsRepo = new SongOptionBreakdownsRepository();
