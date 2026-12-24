import { useUser } from "@/contexts/users/UserContext";
import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { invalidateFollowRelationCache } from "@/hooks/users/followRelationCache";
import { respondToFollowRequest } from "@/services/swr/follows/followRequests";
import type { PendingFollowRequest } from "@/types/users/followRequest";

/**
 * 自分宛の承認待ち一覧と承認・却下操作を管理する。招待URL経由の request と、承認記録を持たない legacy を統合して扱う。
 */
export const useFollowRequests = (enabled = true) => {
  const { fbUser } = useUser();

  const { data, mutate, isLoading } = useAuthedSWRV2<{
    requests: PendingFollowRequest[];
  }>(enabled && fbUser ? `${API_V2_PREFIX}/users/${fbUser.uid}/follow-requests` : null);

  const approve = async (request: PendingFollowRequest) => {
    if (!fbUser) return;
    await respondToFollowRequest(fbUser, request, true);
    mutate();
    invalidateFollowRelationCache(fbUser.uid);
  };

  const reject = async (request: PendingFollowRequest) => {
    if (!fbUser) return;
    await respondToFollowRequest(fbUser, request, false);
    mutate();
    invalidateFollowRelationCache(fbUser.uid);
  };

  return {
    requests: data?.requests ?? [],
    isLoading,
    approve,
    reject,
    refresh: mutate,
  };
};
