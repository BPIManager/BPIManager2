import type { ApiResponse } from "@/types/api";
import { authFetch } from "@/utils/common/fetch";

/**
 * API v2 共通エンベロープ（ApiResponse<T>）を解釈する SWR フェッチャー。v1 の fetcher とは別で、v2 移行済みエンドポイント専用。
 * HTTP エラー・エンベロープ外・error: true は info/status 付きの Error を throw し、正常時は body を返す。
 */

type FetcherUser = { getIdToken: () => Promise<string> } | null;

export interface FetchError extends Error {
  info?: unknown;
  status?: number;
}

function isApiResponse(value: unknown): value is ApiResponse<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof (value as { error: unknown }).error === "boolean" &&
    "body" in value
  );
}

/**
 * `fetch` の `Response` を `ApiResponse<T>` として解釈し、`body` を取り出す。
 * v2 のミューテーション呼び出し側からも利用できるよう分離してある。
 */
export async function unwrapApiResponse<T>(res: Response): Promise<T> {
  const json = (await res.json().catch(() => null)) as unknown;

  if (!res.ok || !isApiResponse(json) || json.error) {
    const message =
      isApiResponse(json) && json.errorMessage
        ? json.errorMessage
        : "An error occurred while fetching the data.";
    const error: FetchError = new Error(message);
    error.info = json ?? {};
    error.status = res.status;
    throw error;
  }

  return json.body as T;
}

export const fetcherV2 = async <T = unknown>(
  args: string | readonly [string, FetcherUser],
): Promise<T> => {
  const url = typeof args === "string" ? args : args[0];
  const user = typeof args === "string" ? null : args[1];

  const headers: HeadersInit = {};

  if (user && typeof user.getIdToken === "function") {
    headers["Authorization"] = `Bearer ${await user.getIdToken()}`;
  }

  const res = await fetch(url, { headers });

  return unwrapApiResponse<T>(res);
};

/** v2 の書き込み系エンドポイントを呼び、body を返す。失敗時は fetcherV2 と同じ Error を throw する */
export async function mutateV2<T = unknown>(
  url: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  fbUser: FetcherUser,
  body?: unknown,
): Promise<T> {
  return unwrapApiResponse<T>(await authFetch(url, method, fbUser, body));
}

/** API が返したエラー文。通信の失敗など、API の応答でないエラーは undefined */
export function apiErrorMessageOf(error: unknown): string | undefined {
  const info = (error as FetchError | null)?.info;
  return isApiResponse(info) ? (info.errorMessage ?? undefined) : undefined;
}
