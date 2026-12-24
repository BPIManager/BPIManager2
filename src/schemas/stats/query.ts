import { IIDX_DIFFICULTIES, IIDX_LEVELS } from "@/constants/iidx/bpiDifficulties";
import { iidxVersionQuerySchema } from "@/schemas/common/version";
import { parseArray } from "@/utils/common/parseArray";
import { z } from "zod";

export const statsQuerySchema = z.object({
  userId: z.string().default(""),
  version: iidxVersionQuerySchema,
  level: z.preprocess(parseArray, z.array(z.coerce.number().int().min(1).max(12).meta({ enum: IIDX_LEVELS.map(Number) }))).default([]),
  difficulty: z
    .preprocess(
      parseArray,
      z.array(
        z
          .string()
          .refine((v): v is (typeof IIDX_DIFFICULTIES)[number] =>
            (IIDX_DIFFICULTIES as readonly string[]).includes(v),
          )
          .meta({ enum: [...IIDX_DIFFICULTIES] }),
      ),
    )
    .default([]),
});

export type StatsQueryInput = z.input<typeof statsQuerySchema>;
export type StatsQueryOutput = z.output<typeof statsQuerySchema>;
