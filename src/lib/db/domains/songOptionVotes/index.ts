import { db } from "@/lib/db";
import type { PlayOption, PlaySideKey } from "@/types/songs/playOptions";

export interface OptionVoteCount {
  side: PlaySideKey;
  option: PlayOption;
  count: number;
  /** 見ている人が高評価しているか */
  mine: boolean;
}

class SongOptionVotesRepository {
  /** 譜面の、サイド・オプションごとの高評価の数 */
  async getCounts(songId: number, viewerId: string | null): Promise<OptionVoteCount[]> {
    const rows = await db
      .selectFrom("songOptionVotes")
      .select(["side", "option", (eb) => eb.fn.countAll<number>().as("count")])
      .select((eb) => eb.fn.max(eb.case().when("userId", "=", viewerId ?? "").then(1).else(0).end()).as("mine"))
      .where("songId", "=", songId)
      .groupBy(["side", "option"])
      .execute();
    return rows.map((r) => ({ side: r.side, option: r.option, count: Number(r.count), mine: Number(r.mine) === 1 }));
  }

  async vote(songId: number, side: PlaySideKey, option: PlayOption, userId: string): Promise<void> {
    await db.insertInto("songOptionVotes").values({ songId, side, option, userId }).onDuplicateKeyUpdate({ userId }).execute();
  }

  async deleteVote(songId: number, side: PlaySideKey, option: PlayOption, userId: string): Promise<void> {
    await db
      .deleteFrom("songOptionVotes")
      .where("songId", "=", songId)
      .where("side", "=", side)
      .where("option", "=", option)
      .where("userId", "=", userId)
      .execute();
  }
}

export const songOptionVotesRepo = new SongOptionVotesRepository();
