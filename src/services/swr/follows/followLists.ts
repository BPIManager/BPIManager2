import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { mutateV2 } from "@/services/swr/fetchV2";

const listsUrl = (fbUser: FirebaseUser) =>
  `${API_V2_PREFIX}/users/${fbUser.uid}/follow-lists`;

export const createFollowList = (
  fbUser: FirebaseUser,
  name: string,
  isPublic: boolean,
) => mutateV2<{ id: number }>(listsUrl(fbUser), "POST", fbUser, { name, isPublic });

export const updateFollowList = (
  fbUser: FirebaseUser,
  listId: number,
  patch: { name: string } | { isPublic: boolean },
) => mutateV2(`${listsUrl(fbUser)}/${listId}`, "PATCH", fbUser, patch);

export const deleteFollowList = (fbUser: FirebaseUser, listId: number) =>
  mutateV2(`${listsUrl(fbUser)}/${listId}`, "DELETE", fbUser);

/** フォロー相手をリストに入れる（belongs）・外す */
export const setFollowListMember = (
  fbUser: FirebaseUser,
  listId: number,
  followingId: string,
  belongs: boolean,
) =>
  mutateV2(
    `${listsUrl(fbUser)}/${listId}/members/${followingId}`,
    belongs ? "PUT" : "DELETE",
    fbUser,
  );
