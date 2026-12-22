import type { NextApiRequest } from "next";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { findRecommendedSongs } from "@/lib/tickets/recommendedSongs";
import { err, ok } from "@/middlewares/api/apiResult";
import { recommendedOptionsQuerySchema } from "@/schemas/songs/recommendedOptions";
import type { HandlerResult } from "@/types/api";
import type { RecommendedOptionsResponse } from "@/types/songs/recommendedOptions";

/** GET /songs/recommended-options */
export async function handleRecommendedOptions(req: NextApiRequest): Promise<HandlerResult<RecommendedOptionsResponse>> {
  const parsed = recommendedOptionsQuerySchema.safeParse(req.query);
  if (!parsed.success) return err(400, "Invalid query");
  const { option, side, level, difficulty, offset, limit } = parsed.data;
  try {
    const songs = await findRecommendedSongs({ option, side, levels: level, difficulties: difficulty });
    return ok({ total: songs.length, items: songs.slice(offset, offset + limit) });
  } catch (error: unknown) {
    return err(500, toErrorMessage(error));
  }
}
