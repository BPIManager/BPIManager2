import type { NextApiRequest } from "next";
import { optimizeGoalsRepo } from "@/lib/db/domains/bpiOptimizer/goals";
import { updateOptimizeGoal } from "@/lib/db/orchestrators/optimizeGoals";
import { err, ok } from "@/middlewares/api/apiResult";
import { toErrorMessage, authUidOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import {
  createOptimizeMemoBodySchema,
  renameOptimizeMemoBodySchema,
} from "@/schemas/optimizeMemo/create";

/** DELETE /users/[userId]/optimizeMemo/[memoId] （withAuth） */
export async function handleDeleteOptimizeMemo(
  req: NextApiRequest,
): Promise<HandleOutcome<{ deleted: true }>> {
  const uid = authUidOf(req);
  const rid = String(req.query.memoId);
  try {
    const success = await optimizeGoalsRepo.delete(uid, rid);
    if (!success) {
      return {
        result: err(404, "Memo not found"),
        targetUserId: uid,
        viewerId: uid,
      };
    }
    return {
      result: ok({ deleted: true }),
      targetUserId: uid,
      viewerId: uid,
    };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: uid,
    };
  }
}

/**
 * 保存済み目標（自動生成・カスタム共通）の曲目・目標BPIを上書き更新する。「目標管理」の編集機能から使う。
 */
export async function handleUpdateOptimizeMemo(
  req: NextApiRequest,
): Promise<HandleOutcome<{ updated: true }>> {
  const uid = authUidOf(req);
  const rid = String(req.query.memoId);
  const parsed = createOptimizeMemoBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: err(
        400,
        parsed.error.issues[0]?.message ?? "Invalid request body",
      ),
      targetUserId: uid,
      viewerId: uid,
    };
  }
  try {
    const success = await updateOptimizeGoal(
      uid,
      rid,
      parsed.data.targetBpi,
      parsed.data.reportData,
      parsed.data.kind ?? "auto",
    );
    if (!success) {
      return {
        result: err(404, "Memo not found"),
        targetUserId: uid,
        viewerId: uid,
      };
    }
    return {
      result: ok({ updated: true }),
      targetUserId: uid,
      viewerId: uid,
    };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: uid,
    };
  }
}

/** PATCH /users/[userId]/optimizeMemo/[memoId] （withAuth）。目標の名前だけを変更する */
export async function handleRenameOptimizeMemo(
  req: NextApiRequest,
): Promise<HandleOutcome<{ updated: true }>> {
  const uid = authUidOf(req);
  const rid = String(req.query.memoId);
  const parsed = renameOptimizeMemoBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: err(
        400,
        parsed.error.issues[0]?.message ?? "Invalid request body",
      ),
      targetUserId: uid,
      viewerId: uid,
    };
  }
  try {
    const success = await optimizeGoalsRepo.rename(
      uid,
      rid,
      parsed.data.name,
    );
    if (!success) {
      return {
        result: err(404, "Memo not found"),
        targetUserId: uid,
        viewerId: uid,
      };
    }
    return { result: ok({ updated: true }), targetUserId: uid, viewerId: uid };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: uid,
    };
  }
}
