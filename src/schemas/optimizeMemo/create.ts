import { z } from "zod";
import { GOAL_NAME_MAX_LENGTH } from "@/utils/goals/name";
import { ALL_RADAR_CATEGORIES } from "@/constants/iidx/radars";
import type { RadarCategory } from "@/types/stats/radar";

const radarCategorySchema = z.enum(
  ALL_RADAR_CATEGORIES as [RadarCategory, ...RadarCategory[]],
);

const optimizationStepSchema = z.object({
  rank: z.number(),
  songId: z.number(),
  title: z.string().max(255),
  difficulty: z.string().max(32),
  difficultyLevel: z.number(),
  notes: z.number(),
  fromBpi: z.number(),
  toBpi: z.number(),
  fromExScore: z.number().nullable(),
  toExScore: z.number(),
  exScoreGap: z.number(),
  bpiGain: z.number(),
  cumulativeTotalBpi: z.number(),
  isUnplayed: z.boolean(),
  radarCategory: radarCategorySchema.nullable(),
  isRadarStrength: z.boolean(),
});

const coldCategoryAdvisorySchema = z.object({
  category: radarCategorySchema,
  playedCount: z.number(),
  suggestions: z
    .array(
      z.object({
        songId: z.number(),
        title: z.string().max(255),
        difficulty: z.string().max(32),
      }),
    )
    .max(20),
});

const optimizationResultSchema = z.object({
  steps: z.array(optimizationStepSchema).max(2000),
  currentTotalBpi: z.number(),
  targetTotalBpi: z.number(),
  originalTargetTotalBpi: z.number().optional(),
  achievable: z.boolean(),
  alreadyAchieved: z.boolean(),
  totalSongCount: z.number(),
  autoAdjustmentNote: z.string().optional(),
  maxAchievableBpi: z.number().optional(),
  coldCategories: z.array(coldCategoryAdvisorySchema).optional(),
});

export const createOptimizeMemoBodySchema = z.object({
  // UIの入力範囲（-15〜100）に合わせる
  targetBpi: z.number().min(-15).max(100),
  reportData: optimizationResultSchema,
  kind: z.enum(["auto", "custom"]).optional(),
  /** 省略時は既定の名前が付く */
  name: z.string().trim().min(1).max(GOAL_NAME_MAX_LENGTH).optional(),
});

export const renameOptimizeMemoBodySchema = z.object({
  name: z.string().trim().min(1).max(GOAL_NAME_MAX_LENGTH),
});

export type CreateOptimizeMemoBodyInput = z.output<
  typeof createOptimizeMemoBodySchema
>;
