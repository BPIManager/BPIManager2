import type { ElementId } from "@bpim/chart-detect";
import { getElementTendency } from "@/lib/elementTendency";
import { ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import type { ElementTendencyResponse } from "@/types/stats/elementTendency";
import type { IIDXVersion } from "@/types/iidx/version";

export type ElementsQuery = { userId: string; version: IIDXVersion; element?: ElementId; level?: number };

/** GET /users/[userId]/stats/elements */
export async function handleStatsElements({ userId, version, element, level }: ElementsQuery): Promise<HandlerResult<ElementTendencyResponse>> {
  return ok(await getElementTendency(userId, version, element, level));
}
