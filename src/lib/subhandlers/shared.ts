import type { NextApiRequest } from "next";
import { IIDX_VERSIONS, latestVersion } from "@/constants/iidx/iidxVersions";
import type { AuthenticatedNextApiRequest } from "@/middlewares/api/withAuth";
import type { HandlerResult } from "@/types/api";

/**
 * subhandler 層で共有する小さなヘルパ群。
 */

/** クエリの version 値を検証し、未知の値なら最新バージョンへフォールバックする */
export function resolveVersion(raw: unknown): string {
  const v = String(raw ?? "");
  return (IIDX_VERSIONS as readonly string[]).includes(v) ? v : latestVersion;
}

/**
 * 500 応答に載せる汎用メッセージを返す。例外の詳細（DBエラーの断片・接続先など）は
 * クライアントに返さず、サーバーログにのみ出す。
 */
export function toErrorMessage(error: unknown): string {
  console.error(error);
  return "Internal Server Error";
}

/** subhandler の戻り値。meta 用に対象ユーザー・閲覧者を結果と一緒に返す */
export interface HandleOutcome<T> {
  result: HandlerResult<T>;
  targetUserId: string;
  viewerId: string | null;
  /** v1 の成功ステータス（201/204 等）を維持するため */
  successStatus?: number;
}

/** パスの `userId`（無ければ空文字） */
export function targetOf(req: NextApiRequest): string {
  return typeof req.query.userId === "string" ? req.query.userId : "";
}

/** withAuth が検証済みの認証ユーザー ID */
export function authUidOf(req: NextApiRequest): string {
  return (req as AuthenticatedNextApiRequest).authUid;
}
