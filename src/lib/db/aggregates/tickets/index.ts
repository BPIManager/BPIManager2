import { db } from "@/lib/db";
import { sql } from "kysely";
import type { TicketSongResult } from "@/types/tickets";
import type { VoteType } from "@/types/db";
import { userStatusLogsReadRepo } from "@/lib/db/domains/userStatusLogs/read";

const PAGE_SIZE = 10;

class TicketsRepository {
  async getLatestTotalBpi(userId: string, version: string): Promise<number | null> {
    const row = await userStatusLogsReadRepo.getLatestTotalBpi(db, userId, version);
    return row ? Number(row.totalBpi) : null;
  }

  // songPatterns・songs・scores・songPatternVotesを横断JOIN
  // した投票付きチケット候補一覧のため、直接クエリを維持する。
  async getTopSongsForTicket(
    pattern: string,
    userId: string,
    version: string,
    totalBpi: number | null,
    offset: number = 0,
    scoreMode: "relative" | "raw" = "relative",
  ): Promise<{ items: Omit<TicketSongResult, "elements">[]; hasMore: boolean }> {
    const latestScores = db
      .selectFrom("scores")
      .select([
        "songId",
        "exScore",
        "bpi",
        "clearState",
        sql<number>`row_number() over(partition by songId order by logId desc)`.as("rn"),
      ])
      .where("userId", "=", userId)
      .where("version", "=", version);

    const maxPatternScores = db
      .selectFrom("songPatterns")
      .select(["songId", (eb) => eb.fn.max("score").as("maxScore")])
      .groupBy("songId");

    const rows = await db
      .selectFrom("songPatterns as sp")
      .innerJoin("songs as s", "s.songId", "sp.songId")
      .leftJoin(latestScores.as("sc"), (join) =>
        join.onRef("sc.songId", "=", "sp.songId").on("sc.rn", "=", 1),
      )
      .leftJoin(maxPatternScores.as("mp"), (join) =>
        join.onRef("mp.songId", "=", "sp.songId"),
      )
      .select([
        "sp.songId",
        "sp.score as patternScore",
        "s.title",
        "s.difficulty",
        "s.difficultyLevel",
        "s.notes",
        "s.bpm",
        "s.textage",
        "sc.exScore",
        "sc.bpi",
        "sc.clearState",
        "mp.maxScore as maxPatternScore",
      ])
      .select(() => [
        sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'upvote')`.as("upvoteCount"),
        sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'downvote')`.as("downvoteCount"),
        sql<VoteType | null>`(SELECT voteType FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND userId = ${userId} LIMIT 1)`.as("myVote"),
      ])
      .where("sp.pattern", "=", pattern)
      .orderBy(
        scoreMode === "raw"
          ? sql`sp.score`
          : sql`CASE WHEN mp.maxScore > 0
                  THEN sp.score / mp.maxScore
                  ELSE -9999 END`,
        "desc",
      )
      .limit(PAGE_SIZE + 1)
      .offset(offset)
      .execute();

    const hasMore = rows.length > PAGE_SIZE;
    const items = (hasMore ? rows.slice(0, PAGE_SIZE) : rows).map((r) => ({
      songId: r.songId,
      title: r.title,
      difficulty: r.difficulty,
      difficultyLevel: r.difficultyLevel,
      notes: r.notes,
      bpm: r.bpm,
      textage: r.textage ?? null,
      patternScore: Number(r.patternScore),
      maxPatternScore: Number(r.maxPatternScore),
      relativeScore: Number(r.maxPatternScore) > 0
        ? (Number(r.patternScore) / Number(r.maxPatternScore)) * 100
        : 0,
      exScore: r.exScore ?? null,
      bpi: r.bpi != null ? Number(r.bpi) : null,
      clearState: r.clearState ?? null,
      bpiGap: totalBpi != null && r.bpi != null ? totalBpi - Number(r.bpi) : null,
      upvoteCount: Number(r.upvoteCount),
      downvoteCount: Number(r.downvoteCount),
      myVote: r.myVote ?? null,
    }));

    return { items, hasMore };
  }
}

export const ticketsRepo = new TicketsRepository();
