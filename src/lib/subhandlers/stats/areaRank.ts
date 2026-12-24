import { usersRepo } from "@/lib/db/domains/users";
import { getArenaVisibility } from "@/lib/arena/visibility";
import { getUserAreaRank } from "@/lib/arena/prefectureRankings";
import { err, ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";

export async function handleStatsAreaRank(q: {
  userId: string;
  viewerId: string | null;
}): Promise<HandlerResult<unknown>> {
  const user = await usersRepo.getIidxId(q.userId);
  if (!user) return err(404, "User not found");
  const { area } = await getArenaVisibility(q.userId, q.viewerId);
  if (!area) return ok(null);
  return ok(getUserAreaRank(user.iidxId) ?? null);
}
