import { withElements } from "@/lib/songElements/profiles";
import type { NextApiRequest } from "next";
import { ticketsRepo } from "@/lib/db/aggregates/tickets";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { err, ok } from "@/middlewares/api/apiResult";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { patternForLookup } from "@/lib/tickets/songPatterns";
import type { TicketFocus, TicketRecommendResult, TicketSide } from "@/types/tickets";
import type { HandlerResult } from "@/types/api";


/** 1 リクエスト内でチケットごとの集計クエリを並列に走らせる上限 */
const TICKET_QUERY_CONCURRENCY = 5;

const VERSION = latestVersion;

export interface HandleOutcome<T> {
  result: HandlerResult<T>;
  targetUserId: string;
  viewerId: string | null;
}

function targetOf(req: NextApiRequest): string {
  return typeof req.query.userId === "string" ? req.query.userId : "";
}

/** 省略時は 1P。それ以外の値は null（400 にする） */
function sideOf(v: unknown): TicketSide | null {
  if (v === undefined || v === "1P") return "1P";
  return v === "2P" ? "2P" : null;
}

/** 省略時は auto（譜面ごとに要素の重視と全体を選ぶ）。それ以外の値は null（400 にする） */
function focusOf(v: unknown): TicketFocus | null {
  if (v === undefined) return "auto";
  return v === "auto" || v === "main" || v === "all" ? v : null;
}

/** GET /users/[userId]/tickets/recommend （withUserApiHandler） */
export async function handleTicketRecommendGet(
  req: NextApiRequest,
  access: { viewerId?: string },
): Promise<HandleOutcome<unknown>> {
  const userId = targetOf(req);
  const viewerId = access.viewerId ?? null;

  const ticketId = req.query.ticketId as string;
  const expiresAt = (req.query.expiresAt as string) ?? "";
  const offset = parseInt((req.query.offset as string) ?? "0", 10);
  const side = sideOf(req.query.side);
  const focus = focusOf(req.query.focus);

  if (!ticketId) {
    return { result: err(400, "ticketId is required"), targetUserId: userId, viewerId };
  }
  if (!side) return { result: err(400, "side must be 1P or 2P"), targetUserId: userId, viewerId };
  if (!focus) return { result: err(400, "focus must be auto, main or all"), targetUserId: userId, viewerId };

  try {
    const totalBpi = await ticketsRepo.getLatestTotalBpi(userId, VERSION);
    const { items, hasMore } = await ticketsRepo.getTopSongsForTicket(ticketId, side, focus, userId, VERSION, totalBpi, offset);
    const result: TicketRecommendResult = {
      ticketId,
      expiresAt,
      side,
      focus,
      pattern: patternForLookup(ticketId, side),
      items: await withElements(items),
      hasMore,
      totalBpi,
    };
    return { result: ok(result), targetUserId: userId, viewerId };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: userId,
      viewerId,
    };
  }
}

/** POST /users/[userId]/tickets/recommend （withUserApiHandler） */
export async function handleTicketRecommendPost(
  req: NextApiRequest,
  access: { viewerId?: string },
): Promise<HandleOutcome<unknown>> {
  const userId = targetOf(req);
  const viewerId = access.viewerId ?? null;

  const body = (req.body ?? {}) as {
    ticketIds: { ticketId: string; expiresAt: string }[];
    side?: unknown;
    focus?: unknown;
  };
  const { ticketIds } = body;
  const side = sideOf(body.side);
  const focus = focusOf(body.focus);

  if (!Array.isArray(ticketIds) || ticketIds.length === 0) {
    return {
      result: err(400, "ticketIds is required"),
      targetUserId: userId,
      viewerId,
    };
  }
  if (ticketIds.length > 50) {
    return {
      result: err(400, "Too many ticketIds (max 50)"),
      targetUserId: userId,
      viewerId,
    };
  }
  if (!side) return { result: err(400, "side must be 1P or 2P"), targetUserId: userId, viewerId };
  if (!focus) return { result: err(400, "focus must be auto, main or all"), targetUserId: userId, viewerId };

  try {
    const totalBpi = await ticketsRepo.getLatestTotalBpi(userId, VERSION);
    const results: TicketRecommendResult[] = [];
    // 重い JOIN を一度に最大 50 本走らせないよう、同時実行数を絞る
    for (let i = 0; i < ticketIds.length; i += TICKET_QUERY_CONCURRENCY) {
      const chunk = ticketIds.slice(i, i + TICKET_QUERY_CONCURRENCY);
      results.push(
        ...(await Promise.all(
          chunk.map(async ({ ticketId, expiresAt }) => {
            const { items, hasMore } = await ticketsRepo.getTopSongsForTicket(ticketId, side, focus, userId, VERSION, totalBpi, 0);
            return {
              ticketId,
              expiresAt,
              side,
              focus,
              pattern: patternForLookup(ticketId, side),
              items: await withElements(items),
              hasMore,
              totalBpi,
            } satisfies TicketRecommendResult;
          }),
        )),
      );
    }
    return { result: ok(results), targetUserId: userId, viewerId };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: userId,
      viewerId,
    };
  }
}
