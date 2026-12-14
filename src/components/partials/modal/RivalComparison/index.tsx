"use client";

import Link from "next/link";
import { User, ChevronRight, Activity } from "lucide-react";
import { useCallback } from "react";
import useSWR, { useSWRConfig } from "swr";
import { useRivalComparison } from "@/hooks/social/useRivalComparison";
import { useProfile } from "@/hooks/users/useProfile";
import { useFollow } from "@/hooks/users/useFollow";
import { useUser } from "@/contexts/users/UserContext";
import { RivalBodySkeleton, RivalHeaderSkeleton } from "./skeleton";
import { RivalHeader, SectionTitle } from "./ui";
import { WinLossStats } from "@/components/partials/common/WinLossStats";
import RadarSectionChart from "@/components/ui/complex/chart/bpi-radar";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { fetcher } from "@/utils/common/fetch";
import { API_PREFIX, API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const RivalComparisonModal = ({
  rivalId,
  isOpen,
  onClose,
  viewerRadar,
  version,
}: {
  rivalId: string | null;
  isOpen: boolean;
  onClose: () => void;
  viewerRadar: Record<string, number | { totalBpi: number }>;
  version?: string;
}) => {
  const { t } = useTranslation();
  const { fbUser, user } = useUser();

  // ログイン時: compare エンドポイントで profile + 勝敗データを1本で取得
  const {
    data,
    isLoading: isRivalLoading,
    isValidating,
    mutate: mutateCompare,
  } = useRivalComparison(rivalId);

  // ゲスト時のみ: plain profile エンドポイントで表示用データを取得
  const { profile: guestProfile, isLoading: isGuestProfileLoading } =
    useProfile(!fbUser ? (rivalId ?? undefined) : undefined);

  // ログイン時のフォロートグル (compare キャッシュを直接更新)
  const { requestFollow, isUpdating } = useFollow(
    fbUser ? (rivalId ?? undefined) : undefined,
  );
  const { mutate: globalMutate } = useSWRConfig();

  const toggleFollow = useCallback(async () => {
    const currentProfile = data?.profile;
    if (!currentProfile || isUpdating) return;
    const currentStatus = currentProfile.relationship.isFollowing;
    const updatedRelationship = {
      ...currentProfile.relationship,
      isFollowing: !currentStatus,
      isMutual: !currentStatus && currentProfile.relationship.isFollowedBy,
    };
    const optimisticData = {
      ...data,
      profile: {
        ...currentProfile,
        follows: {
          ...currentProfile.follows,
          followers:
            currentProfile.follows.followers + (currentStatus ? -1 : 1),
        },
        relationship: updatedRelationship,
      },
    };
    try {
      const followPromise = requestFollow(currentStatus);
      await mutateCompare(
        followPromise.then(() => optimisticData),
        {
          optimisticData,
          rollbackOnError: true,
          populateCache: true,
          revalidate: true,
        },
      );
      // plain profile キャッシュも同期
      const plainKey = [
        `${API_V2_PREFIX}/users/${rivalId}/profile`,
        fbUser?.uid ?? null,
      ];
      globalMutate(
        plainKey,
        (cur: typeof optimisticData | undefined) => {
          if (!cur) return cur;
          return {
            ...cur,
            profile: {
              ...cur.profile,
              follows: optimisticData.profile.follows,
              relationship: updatedRelationship,
            },
          };
        },
        { revalidate: true },
      );
    } catch {
      toast.error(t("common.actionFailed"));
    }
  }, [
    data,
    isUpdating,
    requestFollow,
    mutateCompare,
    globalMutate,
    rivalId,
    fbUser,
    t,
  ]);

  // 未ログイン時にライバルのレーダーを公開エンドポイントで取得
  const v = version ?? latestVersion;
  const { data: rivalRadarData, isLoading: isRivalRadarLoading } = useSWR(
    !fbUser && rivalId && isOpen
      ? `${API_PREFIX}/users/${rivalId}/stats/radar?version=${v}`
      : null,
    fetcher,
    { revalidateOnFocus: false },
  );

  if (!rivalId) return null;

  const profile = data?.profile ?? guestProfile;
  const compare = data?.compare;
  const isLoading = fbUser ? isRivalLoading : isGuestProfileLoading;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        placement="bottom-sheet"
        className="gap-0 p-0 shadow-2xl overflow-hidden"
      >
        <DialogHeader className="p-6 pb-2">
          {isLoading ? (
            <RivalHeaderSkeleton />
          ) : (
            <RivalHeader
              profile={profile}
              isUpdating={isUpdating || isValidating}
              onToggleFollow={toggleFollow}
            />
          )}
        </DialogHeader>

        <div className="p-6 pt-0">
          {isLoading ? (
            <RivalBodySkeleton />
          ) : compare ? (
            <Stack gap="3xl">
              <Separator />

              <WinLossStats
                winLossData={compare.winLoss}
                viewerId={user?.userId}
                rivalId={rivalId ?? undefined}
                myName={user?.userName}
                rivalName={profile?.userName}
                defaultExpanded={false}
              />

              <Stack gap="lg">
                <SectionTitle icon={Activity} label="RADAR COMPARISON" />
                <Inline
                  height="62.5"
                  background="surface-2-soft"
                  mdHeight="75"
                  gap="none"
                  align="center"
                  justify="center"
                  fullWidth
                  radius="card"
                  border="default"
                  padding="xl"
                >
                  <RadarSectionChart
                    data={viewerRadar}
                    rivalData={compare.radar}
                    className="h-full"
                  />
                </Inline>
              </Stack>

              <Button
                asChild
                height="12.5"
                activeScale="sm"
                fullWidth
              >
                <Link href={`/users/${rivalId}`}>
                  <Inline gap="md" align="center" justify="center">
                    <User className="h-5 w-5" />
                    <Text variant="inherit" size="sm">
                      {t("rivalComparison.viewProfile")}
                    </Text>
                    <ChevronRight className="h-5 w-5" />
                  </Inline>
                </Link>
              </Button>
            </Stack>
          ) : !fbUser && rivalRadarData ? (
            <Stack gap="3xl">
              <Separator />

              <Stack gap="lg">
                <SectionTitle icon={Activity} label="RADAR" />
                <Inline
                  height="62.5"
                  background="surface-2-soft"
                  mdHeight="75"
                  gap="none"
                  align="center"
                  justify="center"
                  fullWidth
                  radius="card"
                  border="default"
                  padding="xl"
                >
                  <RadarSectionChart
                    data={{}}
                    rivalData={rivalRadarData}
                    rivalOnly
                    className="h-full"
                  />
                </Inline>
              </Stack>

              <Button
                asChild
                height="12.5"
                activeScale="sm"
                fullWidth
              >
                <Link href={`/users/${rivalId}`}>
                  <Inline gap="md" align="center" justify="center">
                    <User className="h-5 w-5" />
                    <Text variant="inherit" size="sm">
                      {t("rivalComparison.viewProfile")}
                    </Text>
                    <ChevronRight className="h-5 w-5" />
                  </Inline>
                </Link>
              </Button>
            </Stack>
          ) : !fbUser && isRivalRadarLoading ? (
            <RivalBodySkeleton />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RivalComparisonModal;
