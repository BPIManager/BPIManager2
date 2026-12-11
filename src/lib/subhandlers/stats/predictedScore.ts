import { getPredictedScore } from "@/lib/elementTendency";
import { ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import type { IIDXVersion } from "@/types/iidx/version";
import type { PredictedScoreResponse } from "@/types/stats/elementTendency";

export type PredictedScoreQuery = { userId: string; version: IIDXVersion; songId: number };

/** GET /users/[userId]/stats/predicted-score */
export async function handleStatsPredictedScore({ userId, version, songId }: PredictedScoreQuery): Promise<HandlerResult<PredictedScoreResponse>> {
  return ok(await getPredictedScore(userId, version, songId));
}
