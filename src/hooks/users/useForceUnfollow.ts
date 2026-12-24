import { useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { invalidateFollowRelationCache } from "@/hooks/users/followRelationCache";
import { removeFollower } from "@/services/swr/follows/followRequests";

/**
 * 任意のフォロワーを強制的にフォロー解除する。恒久的なブロックではないため、相手は招待URLで再度リクエストできる。
 *
 * @param followerId - 解除対象のフォロワーのユーザー ID
 */
export const useForceUnfollow = (followerId: string) => {
  const { fbUser, refresh } = useUser();
  const [isUpdating, setIsUpdating] = useState(false);

  const forceUnfollow = async () => {
    if (!fbUser || isUpdating) return;
    setIsUpdating(true);
    try {
      await removeFollower(fbUser, followerId);
      refresh();
      invalidateFollowRelationCache(fbUser.uid);
    } finally {
      setIsUpdating(false);
    }
  };

  return { forceUnfollow, isUpdating };
};
