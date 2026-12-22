import type { NextApiRequest, NextApiResponse } from "next";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { writeMiddlewareError } from "./apiResult";
import { checkUserAccess, rejectAccess, type AccessResult } from "./withApi";

type ApiHandler = (
  req: NextApiRequest,
  res: NextApiResponse,
) => unknown | Promise<unknown>;

/**
 * checkUserAccess によるアクセス権チェック・クエリパース・エラーハンドリングをまとめる共通ラッパー。
 * parseQuery はアクセス権チェックより前に行う検証も含めてよい（失敗時は自身でレスポンスを返し null を返す）。
 */
export function withUserApiHandler<T extends { userId: string }>(
  parseQuery: (req: NextApiRequest, res: NextApiResponse) => T | null,
  handler: (
    req: NextApiRequest,
    res: NextApiResponse,
    query: T,
    access: AccessResult,
  ) => unknown | Promise<unknown>,
  options?: {
    onError?: (error: unknown, res: NextApiResponse) => unknown;
    onReject?: (res: NextApiResponse, access: AccessResult) => unknown;
  },
): ApiHandler {
  return async function (req: NextApiRequest, res: NextApiResponse) {
    const onError =
      options?.onError ??
      ((error: unknown, r: NextApiResponse) =>
        writeMiddlewareError(req, r, 500, toErrorMessage(error)));
    const onReject =
      options?.onReject ??
      ((r: NextApiResponse, access: AccessResult) =>
        rejectAccess(r, access, req));

    const query = parseQuery(req, res);
    if (!query) return;

    try {
      const access = await checkUserAccess(req, query.userId);
      if (!access.hasAccess) return onReject(res, access);

      return await handler(req, res, query, access);
    } catch (error: unknown) {
      return onError(error, res);
    }
  };
}
