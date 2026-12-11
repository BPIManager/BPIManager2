import type { NextApiRequest } from "next";
import { CHART_ELEMENTS, type ElementId } from "@bpim/chart-detect";
import { songElementsRepo } from "@/lib/db/aggregates/songElements";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { err, ok } from "@/middlewares/api/apiResult";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import type { HandlerResult } from "@/types/api";
import type { PracticeSongsResponse } from "@/types/songs/practice";

const DEFAULT_LIMIT = 100;

const isElement = (v: unknown): v is ElementId => (CHART_ELEMENTS as readonly unknown[]).includes(v);

/** GET /songs/practice */
export async function handlePracticeSongs(req: NextApiRequest): Promise<HandlerResult<PracticeSongsResponse>> {
  const { element, levels, limit } = req.query;
  if (!isElement(element)) return err(400, "Invalid element");
  const picked = String(levels ?? "").split(",").map(Number);
  const valid = PRACTICE_LEVELS.filter((l) => picked.includes(l));
  if (valid.length === 0) return err(400, "Invalid levels");
  const n = parseInt(String(limit ?? DEFAULT_LIMIT), 10);
  try {
    const items = await songElementsRepo.getPracticeSongs({ element, levels: valid, limit: n >= 1 ? Math.min(n, DEFAULT_LIMIT) : DEFAULT_LIMIT });
    return ok({ element, items });
  } catch (error: unknown) {
    return err(500, toErrorMessage(error));
  }
}
