import { mutate as globalMutate } from "swr";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";

/**
 * プロフィール（見出し・設定・トロフィー）とギャラリーの SWR キャッシュを取り直す。
 * 設定を保存したあと、開いているプロフィールページへすぐ反映するために使う
 *
 * @param userId - 対象ユーザー ID
 */
export function invalidateProfileCache(userId: string) {
  const prefixes = [
    `${API_V2_PREFIX}/users/${userId}/profile`,
    `${API_V2_PREFIX}/users/${userId}/gallery`,
  ];
  return globalMutate(
    (key) =>
      Array.isArray(key) &&
      typeof key[0] === "string" &&
      prefixes.some((p) => (key[0] as string).startsWith(p)),
  );
}
