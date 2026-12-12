import { db } from "@/lib/db";
import { sql } from "kysely";
import type { ElementId } from "@bpim/chart-detect";
import type { TicketFocus, TicketSide, TicketSongResult } from "@/types/tickets";
import type { VoteType } from "@/types/db";
import { userStatusLogsReadRepo } from "@/lib/db/domains/userStatusLogs/read";
import { patternForLookup } from "@/lib/tickets/songPatterns";
import { FOCUS_MARGIN, LAYOUT_ELEMENTS } from "@/lib/tickets/patternFocus";

const PAGE_SIZE = 10;

class TicketsRepository {
  async getLatestTotalBpi(userId: string, version: string): Promise<number | null> {
    const row = await userStatusLogsReadRepo.getLatestTotalBpi(db, userId, version);
    return row ? Number(row.totalBpi) : null;
  }

  // songPatterns・songs・scores・songPatternVotesを横断JOIN
  // した投票付きチケット候補一覧のため、直接クエリを維持する。
  /**
   * チケットの並びが、普通の RANDOM と比べて珍しく良い譜面の順（topRatio の小さい順、同じなら z の大きい順）。
   * focus が main なら譜面ごとにいちばん強い要素を重視した順位、auto ならそれが抜けている譜面だけその順位で並べる。
   * 投票は 1P で見た並び（sp.pattern）に数えるので、曲ページの並び一覧の投票と同じものを指す
   */
  async getTopSongsForTicket(
    ticket: string,
    side: TicketSide,
    focus: TicketFocus,
    userId: string,
    version: string,
    totalBpi: number | null,
    offset: number = 0,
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

    // auto は譜面ごとに prefersFocus と同じ条件で、slot 1 の要素を重視するかを決める
    const usesFocus =
      focus === "main"
        ? sql<number>`f.element IS NOT NULL`
        : focus === "auto"
          ? sql<number>`(f.element IN (${sql.join([...LAYOUT_ELEMENTS])}) AND f.margin >= ${FOCUS_MARGIN})`
          : sql<number>`FALSE`;
    const rank = sql<number>`CASE WHEN ${usesFocus} THEN COALESCE(sp.focusRank1, sp.patternRank) ELSE sp.patternRank END`;
    const ratio = sql<number>`CASE WHEN ${usesFocus} THEN COALESCE(sp.focusTopRatio1, sp.topRatio) ELSE sp.topRatio END`;

    const query = db
      .selectFrom("songPatterns as sp")
      .innerJoin("songs as s", "s.songId", "sp.songId")
      .leftJoin("songPatternFocus as f", (join) => join.onRef("f.songId", "=", "sp.songId").on("f.slot", "=", 1))
      .leftJoin(latestScores.as("sc"), (join) =>
        join.onRef("sc.songId", "=", "sp.songId").on("sc.rn", "=", 1),
      )
      .select([
        "sp.songId",
        "sp.score as patternScore",
        "sp.z",
        "s.title",
        "s.difficulty",
        "s.difficultyLevel",
        "s.notes",
        "s.bpm",
        "s.textage",
        "sc.exScore",
        "sc.bpi",
        "sc.clearState",
        "f.element as focusElement",
      ])
      .select(() => [
        rank.as("patternRank"),
        ratio.as("topRatio"),
        usesFocus.as("usesFocus"),
        sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'upvote')`.as("upvoteCount"),
        sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'downvote')`.as("downvoteCount"),
        sql<VoteType | null>`(SELECT voteType FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND userId = ${userId} LIMIT 1)`.as("myVote"),
      ])
      .where("sp.pattern", "=", patternForLookup(ticket, side));
    const rows = await (focus === "all" ? query.orderBy("sp.topRatio", "asc") : query.orderBy(ratio, "asc"))
      .orderBy("sp.z", "desc")
      .orderBy("sp.songId", "asc")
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
      patternRank: Number(r.patternRank),
      topRatio: Number(r.topRatio),
      z: Number(r.z),
      focusElement: focus !== "all" && Number(r.usesFocus) ? ((r.focusElement as ElementId | null) ?? null) : null,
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
