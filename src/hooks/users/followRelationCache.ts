import { mutate as globalMutate } from "swr";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";

const RELATION_SEGMENTS = [
  "notifications",
  "follows",
  "followers",
  "view-permissions",
  "follow-requests",
  "profile",
];

/**
 * 承認・却下・取消・強制解除の後に、フォロー関係に依存する自分のSWRキャッシュ（通知件数・フォロー/フォロワー・閲覧許可・申請・プロフィール）をまとめて再検証する。
 *
 * @param userId - 操作した（自分の）ユーザー ID
 */
export function invalidateFollowRelationCache(userId: string) {
  const base = `${API_V2_PREFIX}/users/${userId}/`;
  return globalMutate(
    (key) =>
      Array.isArray(key) &&
      typeof key[0] === "string" &&
      key[0].startsWith(base) &&
      RELATION_SEGMENTS.some((s) => key[0].startsWith(`${base}${s}`)),
  );
}
