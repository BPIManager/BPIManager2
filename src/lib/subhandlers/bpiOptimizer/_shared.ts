import type { NextApiRequest } from "next";
import type { AuthenticatedNextApiRequest } from "@/middlewares/api/withAuth";
import type { HandlerResult } from "@/types/api";

/**
 * bpi-optimizer / optimizeMemo（`analytics/bpi-optimizer`・`optimizeMemo/**`）の
 * subhandler 共通型・ヘルパー。
 */
export interface HandleOutcome<T> {
  result: HandlerResult<T>;
  targetUserId: string;
  viewerId: string | null;
}

export function authUidOf(req: NextApiRequest): string {
  return (req as AuthenticatedNextApiRequest).authUid;
}
export function targetOf(req: NextApiRequest): string {
  return typeof req.query.userId === "string" ? req.query.userId : "";
}

/** 総合 BPI の対象になるレベル */
export const TOTAL_BPI_LEVEL = 12;

/** 目標に入れられる曲のレベル。☆11 は総合 BPI には効かない */
export const GOAL_SONG_LEVELS = [11, 12];
