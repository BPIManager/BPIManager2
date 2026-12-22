import { z } from "zod";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { PLAY_OPTIONS } from "@/types/songs/playOptions";
import { parseArray } from "@/utils/common/parseArray";

/** 1 ページの件数の上限 */
export const RECOMMENDED_OPTIONS_MAX_LIMIT = 100;

export const recommendedOptionsQuerySchema = z.object({
  option: z.enum(PLAY_OPTIONS),
  side: z.enum(["1P", "2P"]).default("1P"),
  level: z.preprocess(parseArray, z.array(z.coerce.number().int().min(11).max(12)).min(1)),
  /** 空ならすべての難易度 */
  difficulty: z.preprocess(parseArray, z.array(z.enum(IIDX_DIFFICULTIES as [string, ...string[]]))).default([]),
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(RECOMMENDED_OPTIONS_MAX_LIMIT).default(30),
});
