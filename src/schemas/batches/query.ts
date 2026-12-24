import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import { iidxVersionQuerySchema } from "@/schemas/common/version";
import { z } from "zod";

const batchPathSchema = z.object({
  userId: z.string().min(1),
  batchId: z.string().min(1),
});

export const batchDetailGetQuerySchema = batchPathSchema.extend({
  version: z.enum(IIDX_VERSIONS),
});

export const batchDetailDeleteQuerySchema = batchPathSchema;

export const batchScoresQuerySchema = batchPathSchema.extend({
  version: z.enum(IIDX_VERSIONS),
  type: z.enum(["day", "week", "month"]).default("day"),
  groupedBy: z.enum(["lastPlayed", "createdAt"]).default("createdAt"),
});

export const batchesQuerySchema = z.object({
  userId: z.string().min(1),
  version: iidxVersionQuerySchema,
  groupedBy: z.enum(["lastPlayed", "batch", "createdAt"]).default("batch"),
  topN: z.coerce.number().int().positive().max(100).default(5),
});
