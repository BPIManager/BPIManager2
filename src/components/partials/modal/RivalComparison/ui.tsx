import type { ComponentProps } from "react";
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import { Badge } from "@/components/ui/badge";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import FollowSection from "@/components/partials/common/FollowSection";

import { UserProfileData } from "@/types/users/profile";
import RoleBadge from "@/components/ui/complex/user/role-badge/role-badge";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface RivalHeaderProps {
  profile: UserProfileData | null | undefined;
  isUpdating: boolean;
  onToggleFollow: () => void;
}

type RadarValues = ComponentProps<typeof RadarSectionChart>["data"];

interface RivalRadarCardProps {
  data?: RadarValues;
  rivalData?: RadarValues;
}

export const RivalHeader = ({
  profile,
  isUpdating,
  onToggleFollow,
}: RivalHeaderProps) => {
  const { t } = useTranslation();
  return (
    <Flex w="full" direction="col" gap={3}>
      <Flex
        direction={{ base: "col", md: "row" }}
        align={{ md: "center" }}
        gap={3}
      >
        <Flex flex={1} align="center" gap={3} minW={0}>
          <UserAvatar
            name={profile?.userName}
            src={profile?.profileImage ?? undefined}
            size={12}
          />
          <Flex flex={1} direction="col" gap={1} minW={0}>
            <Flex wrap="wrap" align="center" gap={2}>
              <Text as="h2" textStyle="title" tone="default">
                {profile?.userName}
              </Text>
              {profile?.role && <RoleBadge {...profile.role} />}
              {profile?.relationship?.isMutual && (
                <Badge variant="accent">{t("rivals.mutual")}</Badge>
              )}
            </Flex>
            <Flex wrap="wrap" align="center" gap={2}>
              <ArenaClassBadge
                arenaClass={profile?.stats[0]?.arenaClass || "N/A"}
              />
              <Text textStyle="bodyStrong" numeric tone="default">
                ☆12 BPI {profile?.stats[0]?.totalBpi?.toFixed(2) || "N/A"}
              </Text>
              <Text textStyle="caption" numeric tone="muted">
                {formatIIDXId(profile?.iidxId ?? "")}
              </Text>
            </Flex>
          </Flex>
        </Flex>

        <Box w={{ base: "full", md: "auto" }}>
          <FollowSection
            onModal
            userId={profile?.userId ?? ""}
            isUpdating={isUpdating}
            relationship={
              profile?.relationship ?? {
                isFollowing: false,
                isFollowed: false,
                isSelf: false,
                isMutual: false,
                isFollowedBy: false,
              }
            }
            onToggle={onToggleFollow}
          />
        </Box>
      </Flex>

      {profile?.profileText && (
        <Text
          as="p"
          whitespace="pre-wrap"
          textStyle="caption"
          prose
          tone="muted"
        >
          {profile.profileText}
        </Text>
      )}
    </Flex>
  );
};

/** 自分とライバルのレーダーを重ねたカード。data が無いときはライバルだけを描く */
export const RivalRadarCard = ({ data, rivalData }: RivalRadarCardProps) => {
  const { t } = useTranslation();
  return (
    <DashCard hue="radar" gap={3}>
      <CardHeader title={t("rivalComparison.radar")} />
      <RadarSectionChart
        data={data ?? {}}
        rivalData={rivalData}
        rivalOnly={!data}
      />
    </DashCard>
  );
};
