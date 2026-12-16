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
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { fetcher } from "@/utils/common/fetch";
import { API_PREFIX, API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={profile?.userName ?? ""}
      hideTitle
      size="xl"
      height="tall"
      padded={false}
      headerExtra={
        isLoading ? (
          <RivalHeaderSkeleton />
        ) : (
          <RivalHeader
            profile={profile}
            isUpdating={isUpdating || isValidating}
            onToggleFollow={toggleFollow}
          />
        )
      }
    >
      <Box p={6} pt={0}>
        {isLoading ? (
          <RivalBodySkeleton />
        ) : compare ? (
          <Flex direction="col" gap={6}>
            <Separator />

            <WinLossStats
              winLossData={compare.winLoss}
              viewerId={user?.userId}
              rivalId={rivalId ?? undefined}
              myName={user?.userName}
              rivalName={profile?.userName}
              defaultExpanded={false}
            />

            <Flex direction="col" gap={3}>
              <SectionTitle icon={Activity} label="RADAR COMPARISON" />
              <Flex
                h={{ base: 62.5, md: 75 }}
                w="full"
                align="center"
                justify="center"
                rounded="xl"
                border
                bg="bpim-surface-2/40"
                p={4}
              >
                <RadarSectionChart
                  data={viewerRadar}
                  rivalData={compare.radar}
                  isMini={false}
                />
              </Flex>
            </Flex>

            <Box
              asChild
              h={12.5}
              w="full"
              rounded="xl"
              textStyle="strong"
              _active={{ scale: 95 }}
            >
              <Button asChild>
                <Link href={`/users/${rivalId}`}>
                  <Flex align="center" justify="center" gap={2}>
                    <Box as={User} h={5} w={5} />
                    <Text textStyle="lead">
                      {t("rivalComparison.viewProfile")}
                    </Text>
                    <Box as={ChevronRight} h={5} w={5} />
                  </Flex>
                </Link>
              </Button>
            </Box>
          </Flex>
        ) : !fbUser && rivalRadarData ? (
          <Flex direction="col" gap={6}>
            <Separator />

            <Flex direction="col" gap={3}>
              <SectionTitle icon={Activity} label="RADAR" />
              <Flex
                h={{ base: 62.5, md: 75 }}
                w="full"
                align="center"
                justify="center"
                rounded="xl"
                border
                bg="bpim-surface-2/40"
                p={4}
              >
                <RadarSectionChart
                  data={{}}
                  rivalData={rivalRadarData}
                  rivalOnly
                  isMini={false}
                />
              </Flex>
            </Flex>

            <Box
              asChild
              h={12.5}
              w="full"
              rounded="xl"
              textStyle="strong"
              _active={{ scale: 95 }}
            >
              <Button asChild>
                <Link href={`/users/${rivalId}`}>
                  <Flex align="center" justify="center" gap={2}>
                    <Box as={User} h={5} w={5} />
                    <Text textStyle="lead">
                      {t("rivalComparison.viewProfile")}
                    </Text>
                    <Box as={ChevronRight} h={5} w={5} />
                  </Flex>
                </Link>
              </Button>
            </Box>
          </Flex>
        ) : !fbUser && isRivalRadarLoading ? (
          <RivalBodySkeleton />
        ) : null}
      </Box>
    </ResponsiveSheet>
  );
};

export default RivalComparisonModal;
