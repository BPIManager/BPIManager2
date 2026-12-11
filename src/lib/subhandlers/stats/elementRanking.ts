import type { ElementId } from "@bpim/chart-detect";
import { getElementRanking } from "@/lib/elementTendency/ranking";
import { ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import type { IIDXVersion } from "@/types/iidx/version";
import type { ElementRankingResponse } from "@/types/stats/elementTendency";

/** GET /users/[userId]/stats/element-ranking */
export async function handleStatsElementRanking({ userId, version, element }: { userId: string; version: IIDXVersion; element: ElementId }, viewerId: string | null): Promise<HandlerResult<ElementRankingResponse>> {
  return ok(await getElementRanking(userId, viewerId, version, element));
}
