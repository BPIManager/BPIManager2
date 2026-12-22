import { statsSongTablesRepo } from "@/lib/db/aggregates/stats/songTables";
import { resolveVersion, toErrorMessage, type HandleOutcome } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import { targetOf } from "./_shared";
import type { AuthenticatedNextApiRequest } from "@/middlewares/api/withAuth";

export async function handleUserSongRankings(
  req: AuthenticatedNextApiRequest,
): Promise<HandleOutcome<{ songs: unknown }>> {
  const viewerId = req.authUid;
  const targetUserId = targetOf(req);

  try {
    const songs = await statsSongTablesRepo.getUserSongRankings(
      viewerId,
      resolveVersion(req.query.version),
    );
    return { result: ok({ songs }), targetUserId, viewerId };
  } catch (error: unknown) {
    return { result: err(500, toErrorMessage(error)), targetUserId, viewerId };
  }
}

/** GET /users/[userId]/ranking/tower */
