import { db } from "@/lib/db";
import { sql } from "kysely";
import type { ElementId } from "@bpim/chart-detect";
import type { VoteType } from "@/types/db";

export interface SongPatternRow {
  pattern: string;
  score: number;
  patternRank: number;
  topRatio: number;
  upvoteCount: number;
  downvoteCount: number;
  myVote: VoteType | null;
}

export interface PatternsPage {
  items: SongPatternRow[];
  nextCursor: number | null;
}

/** 重視できる要素。slot 1 がいちばん強い要素 */
export interface PatternFocusOption {
  slot: number;
  element: ElementId;
}

/** 0 = 譜面全体、1〜3 = songPatternFocus の slot */
export type PatternFocusSlot = 0 | 1 | 2 | 3;

/** 保存していない要素を重視した順位（@/lib/tickets/focusRanking で計算したもの） */
export interface ComputedRanking {
  order: string[];
  byPattern: Map<string, { rank: number; topRatio: number }>;
}

const votesOf = (viewerId: string | undefined) =>
  [
    sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'upvote')`.as("upvoteCount"),
    sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'downvote')`.as("downvoteCount"),
    sql<VoteType | null>`(SELECT voteType FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND userId = ${viewerId} LIMIT 1)`.as("myVote"),
  ] as const;

/** slot の順位・topRatio の列。slot の行がない譜面は全体の値を使う */
const rankOf = (slot: PatternFocusSlot) =>
  slot === 0 ? sql<number>`sp.patternRank` : sql<number>`COALESCE(${sql.ref(`sp.focusRank${slot}`)}, sp.patternRank)`;
const ratioOf = (slot: PatternFocusSlot) =>
  slot === 0 ? sql<number>`sp.topRatio` : sql<number>`COALESCE(${sql.ref(`sp.focusTopRatio${slot}`)}, sp.topRatio)`;

const PAGE_SIZE = 100;

class SongPatternsRepository {
  async getPatterns(
    songId: number,
    offset: number,
    viewerId: string,
    sortBy: "score" | "upvote" = "score",
    slot: PatternFocusSlot = 0,
    /** この並び（1P）だけにする。null は絞らない */
    only: readonly string[] | null = null,
  ): Promise<PatternsPage> {
    const rows = await db
      .selectFrom("songPatterns as sp")
      .select(["sp.pattern", "sp.score"])
      .select(() => [
        rankOf(slot).as("patternRank"),
        ratioOf(slot).as("topRatio"),
        sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'upvote')`.as(
          "upvoteCount",
        ),
        sql<number>`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'downvote')`.as(
          "downvoteCount",
        ),
        sql<VoteType | null>`(SELECT voteType FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND userId = ${viewerId} LIMIT 1)`.as(
          "myVote",
        ),
      ])
      .where("sp.songId", "=", songId)
      .$if(only !== null, (qb) => qb.where("sp.pattern", "in", [...only!]))
      .orderBy(
        sortBy === "upvote"
          ? sql`(SELECT COUNT(*) FROM songPatternVotes WHERE songId = sp.songId AND pattern = sp.pattern AND voteType = 'upvote')`
          : sql`-${rankOf(slot)}`,
        "desc",
      )
      // 同順位の行を毎回同じ順で返すため、ソートキーに pattern をタイブレーカーとして加える
      .orderBy("sp.pattern", "asc")
      .limit(PAGE_SIZE + 1)
      .offset(offset)
      .execute();

    const hasMore = rows.length > PAGE_SIZE;
    const items = hasMore ? rows.slice(0, PAGE_SIZE) : rows;

    return {
      items: items.map((r) => ({
        pattern: r.pattern,
        score: Number(r.score),
        patternRank: Number(r.patternRank),
        topRatio: Number(r.topRatio),
        upvoteCount: Number(r.upvoteCount),
        downvoteCount: Number(r.downvoteCount),
        myVote: r.myVote ?? null,
      })),
      nextCursor: hasMore ? offset + PAGE_SIZE : null,
    };
  }

  async vote(
    songId: number,
    pattern: string,
    userId: string,
    voteType: VoteType,
  ): Promise<void> {
    await db
      .insertInto("songPatternVotes")
      .values({ songId, pattern, userId, voteType })
      .onDuplicateKeyUpdate({ voteType })
      .execute();
  }

  async deleteVote(
    songId: number,
    pattern: string,
    userId: string,
  ): Promise<void> {
    await db
      .deleteFrom("songPatternVotes")
      .where("songId", "=", songId)
      .where("pattern", "=", pattern)
      .where("userId", "=", userId)
      .execute();
  }

  /** 計算した順位で並べた 1 ページ。高評価数の順のときは並びだけ保存した表の順にし、順位を差し替える */
  async getPatternsByRanking(
    songId: number,
    offset: number,
    viewerId: string | undefined,
    sortBy: "score" | "upvote",
    ranking: ComputedRanking,
    /** この並び（1P）だけにする。null は絞らない */
    only: readonly string[] | null = null,
  ): Promise<PatternsPage> {
    const withRank = (r: SongPatternRow): SongPatternRow => {
      const at = ranking.byPattern.get(r.pattern);
      return at ? { ...r, patternRank: at.rank, topRatio: at.topRatio } : r;
    };
    if (sortBy === "upvote") {
      const page = await this.getPatterns(songId, offset, viewerId ?? "", "upvote", 0, only);
      return { ...page, items: page.items.map(withRank) };
    }
    const order = only === null ? ranking.order : ranking.order.filter((p) => only.includes(p));
    const patterns = order.slice(offset, offset + PAGE_SIZE);
    const rows =
      patterns.length === 0
        ? []
        : await db
            .selectFrom("songPatterns as sp")
            .select(["sp.pattern", "sp.score", "sp.patternRank", "sp.topRatio"])
            .select(() => votesOf(viewerId))
            .where("sp.songId", "=", songId)
            .where("sp.pattern", "in", patterns)
            .execute();
    const byPattern = new Map(rows.map((r) => [r.pattern, r]));
    const items = patterns.flatMap((p) => {
      const r = byPattern.get(p);
      if (!r) return [];
      return [
        withRank({
          pattern: r.pattern,
          score: Number(r.score),
          patternRank: Number(r.patternRank),
          topRatio: Number(r.topRatio),
          upvoteCount: Number(r.upvoteCount),
          downvoteCount: Number(r.downvoteCount),
          myVote: r.myVote ?? null,
        }),
      ];
    });
    const next = offset + PAGE_SIZE;
    return { items, nextCursor: next < order.length ? next : null };
  }

  /** 譜面で重視できる要素（slot の順） */
  async getFocusOptions(songId: number): Promise<PatternFocusOption[]> {
    const rows = await db.selectFrom("songPatternFocus").select(["slot", "element"]).where("songId", "=", songId).orderBy("slot").execute();
    return rows.map((r) => ({ slot: Number(r.slot), element: r.element as ElementId }));
  }

  /** 指定した並び（1P）それぞれの、譜面全体で見た topRatio */
  async getTopRatios(songId: number, patterns: readonly string[]): Promise<Map<string, number>> {
    const rows = await db
      .selectFrom("songPatterns")
      .select(["pattern", "topRatio"])
      .where("songId", "=", songId)
      .where("pattern", "in", [...patterns])
      .execute();
    return new Map(rows.map((r) => [r.pattern, Number(r.topRatio)]));
  }

  /** 指定した並び（1P）それぞれの topRatio を、全譜面分（songId → 並び → topRatio）。idx_pattern_topRatio だけで読める */
  async getAllTopRatios(patterns: readonly string[]): Promise<Map<number, Map<string, number>>> {
    const rows = await db
      .selectFrom("songPatterns")
      .select(["songId", "pattern", "topRatio"])
      .where("pattern", "in", [...patterns])
      .execute();
    const bySong = new Map<number, Map<string, number>>();
    for (const r of rows) {
      const ratios = bySong.get(r.songId) ?? new Map<string, number>();
      bySong.set(r.songId, ratios.set(r.pattern, Number(r.topRatio)));
    }
    return bySong;
  }

  /** 指定した並び（1P）それぞれの点を、全譜面分（songId → 並び → 点）。idx_pattern_score だけで読める */
  async getAllPatternScores(patterns: readonly string[]): Promise<Map<number, Map<string, number>>> {
    const rows = await db
      .selectFrom("songPatterns")
      .select(["songId", "pattern", "score"])
      .where("pattern", "in", [...patterns])
      .execute();
    const bySong = new Map<number, Map<string, number>>();
    for (const r of rows) {
      const scores = bySong.get(r.songId) ?? new Map<string, number>();
      bySong.set(r.songId, scores.set(r.pattern, Number(r.score)));
    }
    return bySong;
  }

  /** 1 譜面の、並び（1P）→ 点。patterns を省くと 5040 通りすべて */
  async getPatternScores(songId: number, patterns?: readonly string[]): Promise<Map<string, number>> {
    const rows = await db
      .selectFrom("songPatterns")
      .select(["pattern", "score"])
      .where("songId", "=", songId)
      .$if(patterns !== undefined, (qb) => qb.where("pattern", "in", [...patterns!]))
      .execute();
    return new Map(rows.map((r) => [r.pattern, Number(r.score)]));
  }

  /** 譜面ごとの、点の標準偏差と、正規・MIRROR の良いほうの点。1 譜面で 5040 行を読む */
  async getScoreSpreads(songIds: readonly number[]): Promise<{ songId: number; sd: number; bestFixedScore: number }[]> {
    if (songIds.length === 0) return [];
    const rows = await db
      .selectFrom("songPatterns")
      .select([
        "songId",
        sql<number>`STDDEV_POP(score)`.as("sd"),
        sql<number | null>`MAX(CASE WHEN pattern IN ('1234567', '7654321') THEN score END)`.as("bestFixedScore"),
      ])
      .where("songId", "in", [...songIds])
      .groupBy("songId")
      .execute();
    return rows.flatMap((r) => (r.bestFixedScore === null ? [] : [{ songId: r.songId, sd: Number(r.sd), bestFixedScore: Number(r.bestFixedScore) }]));
  }

  /** 1 つの並びの点と、5040 通り中の順位・topRatio（作り直しのときに保存した値） */
  async searchPattern(
    songId: number,
    pattern: string,
    slot: PatternFocusSlot = 0,
  ): Promise<{ score: number; rank: number; topRatio: number; total: number } | null> {
    const row = await db
      .selectFrom("songPatterns as sp")
      .select(["sp.score"])
      .select(() => [
        rankOf(slot).as("patternRank"),
        ratioOf(slot).as("topRatio"),
        sql<number>`(SELECT COUNT(*) FROM songPatterns WHERE songId = ${songId})`.as("total"),
      ])
      .where("sp.songId", "=", songId)
      .where("sp.pattern", "=", pattern)
      .executeTakeFirst();

    if (!row) return null;
    return {
      score: Number(row.score),
      rank: Number(row.patternRank),
      topRatio: Number(row.topRatio),
      total: Number(row.total),
    };
  }
}

export const songPatternsRepo = new SongPatternsRepository();
