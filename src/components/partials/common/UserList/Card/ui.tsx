import { TrendingUp, TrendingDown } from "lucide-react";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { getRoleCardStyle } from "@/constants/theme/roleCardStyle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { RecommendedUser } from "@/types/users/list";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import { ROLE_ICON } from "@/constants/theme/roleIcon";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const UserRecommendationCard = ({
  user,
  viewerRadar,
  viewerTotalBpi,
  currentSort = "totalBpi",
  onClick,
}: {
  user: RecommendedUser & {
    radar: Record<string, number>;
    profileText?: string | null;
  };
  viewerRadar: Record<string, number | { totalBpi: number }>;
  viewerTotalBpi: number;
  currentSort?: string;
  onClick: () => void;
}) => {
  const { t } = useTranslation();
  const timeAgo = user.updatedAt ? dayjs(user.updatedAt).fromNow() : "-";
  const isTotalBpi = currentSort === "totalBpi";
  const displayLabel = isTotalBpi
    ? "TOTAL BPI"
    : `${currentSort.toUpperCase()} BPI`;

  const displayValue = isTotalBpi
    ? user.totalBpi
    : (user.radar[currentSort.toUpperCase()] ?? -15);

  const radarVal = viewerRadar[currentSort.toUpperCase()];
  const viewerCompareValue = isTotalBpi
    ? viewerTotalBpi
    : ((typeof radarVal === "object" && radarVal !== null
        ? radarVal.totalBpi
        : radarVal) ?? -15);

  const diff = displayValue - viewerCompareValue;
  const isTarget = diff > 0;
  const roleIcon = user.role ? ROLE_ICON[user.role.role] : null;
  const RoleIcon = roleIcon?.icon ?? null;

  return (
    <Flex
      as="button"
      onClick={onClick}
      group
      position="relative"
      w="full"
      direction="row"
      align="stretch"
      justify="between"
      gap={{ base: 3, md: 6 }}
      overflow="hidden"
      rounded="2xl"
      border
      pad={{ base: "md", md: "lg" }}
      textAlign="left"
      transition="all"
      duration={300}
      bg="bpim-bg/80"
      borderColor={!user.role ? "bpim-border" : undefined}
      _hover={{
        translateY: -1,
        bg: "bpim-surface-2/90",
        borderColor: !user.role ? "bpim-border" : undefined,
      }}
      className={user.role ? getRoleCardStyle(user.role) : undefined}
    >
      <Box
        position="absolute"
        left={0}
        top={0}
        bottom={0}
        w={1}
        opacity={80}
        style={{ backgroundColor: getBpiColorStyle(user.totalBpi).bg }}
      />
      {RoleIcon && (
        <Box
          asChild
          position="absolute"
          bottom={2}
          right={2}
          h={16}
          w={16}
          opacity="[0.07]"
          pointerEvents="none"
        >
          <RoleIcon className={roleIcon!.color} />
        </Box>
      )}

      <Flex
        flex={1}
        direction="col"
        gap={{ base: 2, md: 4 }}
        padY="xs"
        minW={0}
      >
        <Flex w="full" align="center" gap={{ base: 2, md: 3 }}>
          <Box asChild h={{ base: 8, md: 12 }} w={{ base: 8, md: 12 }}>
            <Avatar frame="thick">
              <AvatarImage src={user.profileImage ?? ""} />
              <AvatarFallback>{user.userName.slice(0, 2)}</AvatarFallback>
            </Avatar>
          </Box>

          <Flex flex={1} direction="col" gap={0} minW={0}>
            <Flex align="center" gap={1.5} minW={0}>
              <Text truncate textStyle="bodyStrong" tone="default">
                {user.userName}
              </Text>
              {user.role && <RoleBadge {...user.role} />}
            </Flex>
            <Flex align="center" gap={1.5} wrap="wrap">
              <ArenaClassBadge arenaClass={user.arenaClass} size="sm" />
              <Text textStyle="caption" numeric tone="muted">
                ID: {formatIIDXId(user.iidxId)}
              </Text>
            </Flex>
            <Text textStyle="caption" tone="muted">
              {t("common.lastUpdated")}
              {timeAgo}
            </Text>
          </Flex>
        </Flex>

        <Flex direction="col" gap={0.5}>
          <Text
            display="block"
            textStyle="label"
            tone={isTotalBpi ? "muted" : "primary"}
          >
            {displayLabel}
          </Text>
          <Flex align="baseline" gap={1.5}>
            <Text textStyle="title" numeric tone="default">
              {displayValue.toFixed(2)}
            </Text>
            <Flex
              align="center"
              gap={0.5}
              padB="xs"
              tone={isTarget ? "warning" : "primary"}
            >
              {isTarget ? (
                <Box as={TrendingUp} h={2.5} w={2.5} />
              ) : (
                <Box as={TrendingDown} h={2.5} w={2.5} />
              )}
              <Text textStyle="label" numeric>
                {isTarget ? "+" : ""}
                {diff.toFixed(2)}
              </Text>
            </Flex>
          </Flex>
        </Flex>

        <Flex direction="col" gap={0.5} w="full">
          <Text display="block" textStyle="label" tone="muted">
            COMMENT
          </Text>
          <Text
            as="p"
            lineClamp={{ base: 1, md: 2 }}
            textStyle="caption"
            prose
            tone="muted"
          >
            {user.profileText || "-"}
          </Text>
        </Flex>
      </Flex>

      <Surface
        display="flex"
        variant="sunken"
        padding="xs"
        h={{ base: 25, sm: 30, md: 35 }}
        w={{ base: 25, sm: 30, md: 35 }}
        shrink={0}
        self="center"
        align="center"
        justify="center"
      >
        <RadarSectionChart
          data={viewerRadar}
          rivalData={user.radar}
          isMini={true}
        />
      </Surface>
    </Flex>
  );
};

export default UserRecommendationCard;
