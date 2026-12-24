import type { IIDXVersion } from "@/types/iidx/version";
import type { NextApiRequest } from "next";
import { scoreTimelineRepo } from "@/lib/db/aggregates/scoreTimeline";
import { statsSongTablesRepo } from "@/lib/db/aggregates/stats/songTables";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { calculateTotalBpi } from "@/lib/logs/calculateTotalBpi";
import { err, ok } from "@/middlewares/api/apiResult";
import { invalidQuery } from "@/middlewares/api/validationError";
import { toErrorMessage, targetOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import { batchesQuerySchema } from "@/schemas/batches/query";
import type { AccessResult } from "@/middlewares/api/withApi";

/** GET /users/[userId]/batches （withUserApiHandler） */
export async function handleBatchesList(
  req: NextApiRequest,
  access: AccessResult,
): Promise<HandleOutcome<unknown>> {
  const targetUserId = targetOf(req);
  const viewerId = access.viewerId ?? null;

  const parsed = batchesQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return {
      result: invalidQuery(parsed.error, batchesQuerySchema),
      targetUserId,
      viewerId,
    };
  }

  const { userId, version, groupedBy, topN } = parsed.data;

  try {
    if (groupedBy === "lastPlayed") {
      const [history, fullMaster] = await Promise.all([
        statsSongTablesRepo.getScoreHistory(userId, version, [], []),
        songMasterRepo.getSongMasterWithDef(undefined, version as IIDXVersion),
      ]);
      const level12Master = fullMaster.filter((s) => s.difficultyLevel === 12);
      const timeline = calculateTotalBpi(history, level12Master, version, topN);
      return { result: ok(timeline), targetUserId, viewerId };
    }

    const timeline = await scoreTimelineRepo.getTimelineByBatches({
      userId,
      version,
      topN,
    });
    return { result: ok(timeline), targetUserId, viewerId };
  } catch (error: unknown) {
    return { result: err(500, toErrorMessage(error)), targetUserId, viewerId };
  }
}
