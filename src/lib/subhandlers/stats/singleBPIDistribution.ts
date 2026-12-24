import { statsLatestScoresRepo } from "@/lib/db/aggregates/stats/latestScores";
import { ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import type { StepQuery } from "./_shared";
import type { RankDistItem } from "@/types/stats/distribution";

export async function handleStatsSingleBpiDistribution(
  q: StepQuery & { atLeast?: number },
): Promise<HandlerResult<unknown>> {
  const { userId, version, levels, difficulties, step, atLeast } = q;
  const scores = await statsLatestScoresRepo.getLatestScoresWithMusicData(
    userId,
    version,
  );
  const distribution: RankDistItem[] = [];
  distribution.push({ label: "<-10", count: 0 });
  for (let v = -10; v < 100; v += step) {
    distribution.push({ label: v.toString(), count: 0 });
  }
  distribution.push({ label: "100+", count: 0 });

  scores.forEach((s) => {
    if (!s.exScore || s.exScore <= 0) return;
    if (levels.length > 0 && !levels.includes(s.difficultyLevel as number))
      return;
    if (
      difficulties.length > 0 &&
      !difficulties.includes(s.difficulty as string)
    )
      return;
    const bpi = s.bpi ?? -15;
    let idx: number;
    if (bpi < -10) {
      idx = 0;
    } else if (bpi >= 100) {
      idx = distribution.length - 1;
    } else {
      idx = Math.floor((bpi - -10) / step) + 1;
    }
    const band = distribution[idx];
    if (!band) return;
    band.count++;
    if (atLeast !== undefined && bpi >= atLeast) band.atLeastCount = (band.atLeastCount ?? 0) + 1;
  });
  return ok(distribution);
}
