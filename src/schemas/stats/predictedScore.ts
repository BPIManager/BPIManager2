import { z } from "zod";
import { iidxVersionQuerySchema } from "@/schemas/common/version";

export const statsPredictedScoreSchema = z.object({
  userId: z.string().min(1),
  version: iidxVersionQuerySchema,
  songId: z.coerce.number().int().positive(),
});
