import type { NextApiRequest } from "next";
import { optimizeGoalsAggregateRepo } from "@/lib/db/aggregates/bpiOptimizer/goals";
import { saveOptimizeGoal } from "@/lib/db/orchestrators/optimizeGoals";
import { checkUserAccess } from "@/middlewares/api/withApi";
import { accessError, err, ok } from "@/middlewares/api/apiResult";
import { invalidBody } from "@/middlewares/api/validationError";
import { toErrorMessage, authUidOf, targetOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import { createOptimizeMemoBodySchema } from "@/schemas/optimizeMemo/create";

export async function handleOptimizeMemoList(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const uid = targetOf(req);
  try {
    const access = await checkUserAccess(req, uid);
    const viewerId = access.viewerId ?? null;
    const denied = accessError(access);
    if (denied) return { result: denied, targetUserId: uid, viewerId };

    const memos = await optimizeGoalsAggregateRepo.getByUserId(uid);
    return { result: ok(memos), targetUserId: uid, viewerId };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: null,
    };
  }
}

/** POST /users/[userId]/optimizeMemo （withAuth、v1 は 201） */
export async function handleCreateOptimizeMemo(
  req: NextApiRequest,
): Promise<HandleOutcome<{ reportId: unknown }>> {
  const uid = authUidOf(req);
  const parsed = createOptimizeMemoBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: invalidBody(parsed.error, createOptimizeMemoBodySchema),
      targetUserId: uid,
      viewerId: uid,
    };
  }
  try {
    const reportId = await saveOptimizeGoal(
      uid,
      parsed.data.targetBpi,
      parsed.data.reportData,
      parsed.data.kind ?? "auto",
      parsed.data.name,
    );
    return { result: ok({ reportId }), targetUserId: uid, viewerId: uid };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: uid,
    };
  }
}

/** DELETE /users/[userId]/optimizeMemo/[memoId] （withAuth、v1 は 204） */
