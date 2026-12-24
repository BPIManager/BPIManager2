import { latestVersion } from "@/constants/iidx/iidxVersions";
import { IIDX_LEVELS } from "@/constants/iidx/bpiDifficulties";
import type { NextApiRequest, NextApiResponse } from "next";
import type { HandlerResult } from "@/types/api";
import type { StatsQuery } from "@/types/stats/query";
import { writeV2Result } from "@/middlewares/api/apiResult";
import { invalidParams, toParamsJsonSchema } from "@/middlewares/api/validationError";
import { statsQuerySchema } from "@/schemas/stats/query";

type ParseResult = { query: StatsQuery } | { failure: Extract<HandlerResult<never>, { ok: false }> };

function parse(query: NextApiRequest["query"]): ParseResult {
  const parsed = statsQuerySchema.safeParse({
    userId: query.userId,
    version: query.version ?? latestVersion,
    level: query.level,
    difficulty: query.difficulty,
  });
  if (!parsed.success) {
    const failure = invalidParams(parsed.error, statsQuerySchema, {
      in: "query",
      fallback: "Missing parameters",
    });
    if (!failure.ok) return { failure };
  }
  const data = parsed.data!;
  return {
    query: {
      userId: data.userId,
      version: data.version,
      levels: data.level.filter((n) =>
        (IIDX_LEVELS as readonly string[]).includes(String(n)),
      ),
      difficulties: data.difficulty,
    },
  };
}

/** API v1 用。不正なときは `{ message }` で 400 を返す */
export function parseStatsQuery(
  query: NextApiRequest["query"],
  res: NextApiResponse,
): StatsQuery | null {
  const result = parse(query);
  if ("query" in result) return result.query;
  res.status(400).json({ message: result.failure.message });
  return null;
}

/** API v2 用。不正なときは詳細つきの共通エンベロープで 400 を返す */
export function parseStatsQueryV2(
  query: NextApiRequest["query"],
  res: NextApiResponse,
): StatsQuery | null {
  const result = parse(query);
  if ("query" in result) return result.query;
  writeV2Result(res, result.failure);
  return null;
}

/** 「レベルか難易度の少なくとも一方が必須」の、検証と JSON Schema での表現 */
const FILTER_KEYS = ["level", "difficulty"] as const;
const hasFilter = (q: StatsQuery) => q.levels.length > 0 || q.difficulties.length > 0;
const filterRequiredJsonSchema = () => ({
  ...(toParamsJsonSchema(statsQuerySchema) as object),
  anyOf: FILTER_KEYS.map((key) => ({
    type: "object",
    required: [key],
    properties: { [key]: { type: "array", items: {}, minItems: 1 } },
  })),
});

/** parseStatsQueryV2 に加えて、レベルか難易度の指定を必須にする */
export function parseFilteredStatsQueryV2(
  query: NextApiRequest["query"],
  res: NextApiResponse,
): StatsQuery | null {
  const q = parseStatsQueryV2(query, res);
  if (!q || hasFilter(q)) return q;
  writeV2Result(res, {
    ok: false,
    status: 400,
    message: "Required parameters are missing",
    details: {
      in: "query",
      issues: [
        {
          path: [...FILTER_KEYS],
          code: "missing_parameters",
          message: "At least one of level or difficulty is required",
        },
      ],
      schema: filterRequiredJsonSchema(),
    },
  });
  return null;
}
