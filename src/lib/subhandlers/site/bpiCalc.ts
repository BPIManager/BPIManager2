import { z } from "zod";
import { BpiCalculator } from "@/lib/bpi";
import { getArenaAverages } from "@/lib/cache/arenaAverages";
import {
  getSongWithDefByInfinitasTitle,
  getSongWithDefCached,
} from "@/lib/cache/songDefs";
import { scoreActivityRepo } from "@/lib/db/domains/scores/activity";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { IIDX_VERSIONS, latestVersion } from "@/constants/iidx/iidxVersions";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import { invalidQuery } from "@/middlewares/api/validationError";
import type { HandlerResult } from "@/types/api";
import type { NextApiRequest } from "next";

const bpiCalcQuerySchema = z.object({
  title: z.string().min(1),
  difficulty: z.enum(IIDX_DIFFICULTIES),
  exScore: z.coerce.number().int().min(0),
  version: z
    .enum(IIDX_VERSIONS)
    .optional()
    .transform((v) => v ?? latestVersion),
  includeRank: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  includeCurve: z
    .string()
    .optional()
    .transform((v) => v === "true"),
});

/** v2 は計算モデルも選べる。v1=皆伝平均とWRの2アンカー、v2=分布ベース（アプリの表示値）、both=両方 */
const bpiCalcV2QuerySchema = bpiCalcQuerySchema.extend({
  model: z.enum(["v1", "v2", "both"]).default("v2"),
});

/** 曲の BPI 曲線として返す BPI の目盛り（BPIM2 の曲詳細チャートと同じ） */
const BPI_CURVE_BASIS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0] as const;

/**
 * GET /bpi/calc
 *
 * @param options.extended - v2 ルート用。計算モデルの指定と、INFINITAS 表記の曲名の補正を有効にする
 */
export async function handleBpiCalc(
  req: NextApiRequest,
  { extended = false }: { extended?: boolean } = {},
): Promise<HandlerResult<unknown>> {
  const schema = extended ? bpiCalcV2QuerySchema : bpiCalcQuerySchema;
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return invalidQuery(parsed.error, schema, "Invalid parameters");
  }

  const { title, difficulty, exScore, version, includeRank, includeCurve } = parsed.data;
  const model = "model" in parsed.data ? parsed.data.model : "v2";

  try {
    const exact = await getSongWithDefCached(title, difficulty);
    const song =
      exact ??
      (extended ? await getSongWithDefByInfinitasTitle(title, difficulty) : null);
    if (!song) return err(404, "Song not found");

    if (exScore > song.notes * 2) {
      return err(400, `exScore exceeds maximum (${song.notes * 2})`);
    }

    const songData = {
      notes: song.notes,
      kaidenAvg: song.kaidenAvg ?? null,
      wrScore: song.wrScore ?? null,
      coef: song.coef ?? null,
      mu: song.mu ?? null,
      sigma: song.sigma ?? null,
      residualVar: song.residualVar ?? null,
    };
    const bpiV2 = BpiCalculator.calc(exScore, songData);
    const bpiV1 = model === "v2" ? null : BpiCalculator.calcV1(exScore, songData);
    const bpi = model === "v1" ? bpiV1 : bpiV2;

    // BPI 100〜0 に必要な EX スコア。includeCurve=true のときだけ返す。算出できない曲（mu/sigma なし）は空配列
    const curve = includeCurve
      ? BPI_CURVE_BASIS.flatMap((b) => {
          const score = BpiCalculator.calcFromBPI(b, songData, true);
          return score === null ? [] : [{ bpi: b, score }];
        })
      : null;

    // 順位の推定は V2 の分布に基づくので、V1 の値からは出さない
    const estimatedRankByFormula =
      model !== "v1" && bpi !== null ? BpiCalculator.estimateRank(bpi) : null;

    const { rank: bpimRank, total: bpimTotal } = includeRank
      ? await scoreActivityRepo.getSongBpimRank(song.songId, exScore, version)
      : { rank: null, total: null };

    let arenaAverages = null;
    if (song.difficultyLevel === 11 || song.difficultyLevel === 12) {
      const entries = await getArenaAverages(version, song.difficultyLevel);
      const entry = entries?.find(
        (e) => e.title === song.title && e.difficulty === song.difficulty,
      );
      arenaAverages = entry?.averages ?? null;
    }

    return ok({
      song: {
        title: song.title,
        difficulty: song.difficulty,
        difficultyLevel: song.difficultyLevel,
        notes: song.notes,
      },
      bpi,
      ...(curve ? { curve } : {}),
      ...(model === "both" ? { models: { v1: bpiV1, v2: bpiV2 } } : {}),
      ...(exact
        ? {}
        : {
            warnings: [
              {
                code: "TITLE_CORRECTED",
                message: `No exact match for "${title}". Calculated as "${song.title}" using the INFINITAS title table.`,
                requestedTitle: title,
                resolvedTitle: song.title,
              },
            ],
          }),
      rank: { estimatedRank: estimatedRankByFormula, bpimRank, bpimTotal },
      metadata: { version, arenaAverages, ...(extended ? { model } : {}) },
    });
  } catch (error: unknown) {
    console.error("BPI calc error:", error);
    return err(500, toErrorMessage(error));
  }
}
