import { toErrorMessage } from "@/lib/subhandlers/shared";
import { getRecommendedPlayOptions } from "@/lib/tickets/recommendedOptions";
import { err, ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import type { RecommendedPlayOptionsResponse } from "@/types/songs/playOptions";

/** GET /songs/play-options */
export async function handleRecommendedPlayOptions(): Promise<HandlerResult<RecommendedPlayOptionsResponse>> {
  try {
    return ok({ items: await getRecommendedPlayOptions() });
  } catch (error: unknown) {
    return err(500, toErrorMessage(error));
  }
}
