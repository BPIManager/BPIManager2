import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { mutateV2 } from "@/services/swr/fetchV2";
import type { PendingFollowRequest } from "@/types/users/followRequest";

const meUrl = (fbUser: FirebaseUser) => `${API_V2_PREFIX}/users/${fbUser.uid}`;

/** 承認待ちを承認（approve）・却下する。実行先のエンドポイントは kind によって異なる */
export const respondToFollowRequest = (
  fbUser: FirebaseUser,
  request: PendingFollowRequest,
  approve: boolean,
) =>
  mutateV2(
    request.kind === "request"
      ? `${meUrl(fbUser)}/follow-requests/${request.id}`
      : `${meUrl(fbUser)}/followers/${request.requesterId}`,
    approve ? "POST" : "DELETE",
    fbUser,
  );

/** フォロワーを強制的に外す */
export const removeFollower = (fbUser: FirebaseUser, followerId: string) =>
  mutateV2(`${meUrl(fbUser)}/followers/${followerId}`, "DELETE", fbUser);

/** 閲覧権限だけを取り消す（フォロー関係は残る） */
export const revokeViewPermission = (
  fbUser: FirebaseUser,
  followerId: string,
) =>
  mutateV2(`${meUrl(fbUser)}/view-permissions/${followerId}`, "DELETE", fbUser);

/** 自分の招待URLのトークンを発行・再発行する */
export const regenerateFollowInvite = (fbUser: FirebaseUser) =>
  mutateV2<{ token: string }>(`${meUrl(fbUser)}/follow-invite`, "POST", fbUser);

/** 招待URLのトークンで、発行者へフォローを申し込む */
export const submitFollowRequest = (fbUser: FirebaseUser, token: string) =>
  mutateV2<{ status: "requested" | "followed" }>(
    `${API_V2_PREFIX}/follow-requests`,
    "POST",
    fbUser,
    { token },
  );

export const withdrawFollowRequest = (
  fbUser: FirebaseUser,
  targetUserId: string,
) =>
  mutateV2(`${API_V2_PREFIX}/follow-requests/${targetUserId}`, "DELETE", fbUser);
