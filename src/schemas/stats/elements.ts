import { TENDENCY_API_LEVELS, isSongElement } from "@/constants/iidx/songElements";
import { iidxVersionQuerySchema } from "@/schemas/common/version";
import { z } from "zod";

export const statsElementsSchema = z.object({
  userId: z.string().min(1),
  version: iidxVersionQuerySchema,
  element: z.string().refine(isSongElement).optional(),
  level: z.coerce
    .number()
    .refine((v) => TENDENCY_API_LEVELS.includes(v))
    .optional(),
});
