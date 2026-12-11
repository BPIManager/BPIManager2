import { isSongElement } from "@/constants/iidx/songElements";
import { iidxVersionQuerySchema } from "@/schemas/common/version";
import { z } from "zod";

export const statsElementsSchema = z.object({
  userId: z.string().min(1),
  version: iidxVersionQuerySchema,
  element: z.string().refine(isSongElement).optional(),
});
