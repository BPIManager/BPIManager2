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
      p={{ base: 3, md: 5 }}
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

      <Flex flex={1} direction="col" gap={{ base: 2, md: 4 }} py={1} minW={0}>
        <Flex w="full" align="center" gap={{ base: 2, md: 3 }}>
          <Box
            asChild
            h={{ base: 8, md: 12 }}
            w={{ base: 8, md: 12 }}
            border={2}
            borderColor="bpim-border"
          >
            <Avatar>
              <AvatarImage src={user.profileImage ?? ""} />
              <AvatarFallback>{user.userName.slice(0, 2)}</AvatarFallback>
            </Avatar>
          </Box>

          <Flex flex={1} direction="col" gap={0} minW={0}>
            <Flex align="center" gap={1.5} minW={0}>
              <Text
                truncate
                fontSize={{ base: "xs", md: "base" }}
                fontWeight="bold"
                color="bpim-text"
              >
                {user.userName}
              </Text>
              {user.role && <RoleBadge {...user.role} />}
            </Flex>
            <Flex align="center" gap={1.5} wrap="wrap">
              <ArenaClassBadge arenaClass={user.arenaClass} size="sm" />
              <Text
                fontFamily="mono"
                fontSize={{ base: "2xs", md: "xs" }}
                color="bpim-muted"
              >
                ID: {formatIIDXId(user.iidxId)}
              </Text>
            </Flex>
            <Text fontSize={{ base: "2xs", md: "xs" }} color="bpim-muted">
              {t("common.lastUpdated")}
              {timeAgo}
            </Text>
          </Flex>
        </Flex>

        <div>
          <Text
            display="block"
            fontSize="2xs"
            fontWeight="bold"
            mb={0.5}
            color={isTotalBpi ? "bpim-muted" : "bpim-primary"}
          >
            {displayLabel}
          </Text>
          <Flex align="baseline" gap={1.5}>
            <Text
              fontFamily="mono"
              fontSize={{ base: "lg", md: "2xl" }}
              fontWeight="bold"
              color="bpim-text"
              leading="none"
            >
              {displayValue.toFixed(2)}
            </Text>
            <Flex
              align="center"
              gap={0.5}
              pb={0.5}
              color={isTarget ? "bpim-warning" : "bpim-primary"}
            >
              {isTarget ? (
                <Box as={TrendingUp} h={2.5} w={2.5} />
              ) : (
                <Box as={TrendingDown} h={2.5} w={2.5} />
              )}
              <Text
                fontFamily="mono"
                fontSize={{ base: "2xs", md: "xs" }}
                fontWeight="bold"
              >
                {isTarget ? "+" : ""}
                {diff.toFixed(2)}
              </Text>
            </Flex>
          </Flex>
        </div>

        <Box w="full">
          <Text
            display="block"
            fontSize="2xs"
            fontWeight="bold"
            color="bpim-muted"
            mb={0.5}
          >
            COMMENT
          </Text>
          <Text
            as="p"
            lineClamp={{ base: 1, md: 2 }}
            fontSize={{ base: "2xs", md: "xs" }}
            leading="relaxed"
            color="bpim-muted"
          >
            {user.profileText || "-"}
          </Text>
        </Box>
      </Flex>

      <Flex
        h={{ base: 25, sm: 30, md: 35 }}
        w={{ base: 25, sm: 30, md: 35 }}
        shrink={0}
        self="center"
        align="center"
        justify="center"
        rounded="xl"
        border
        borderColor="bpim-border"
        bg="bpim-bg/40"
        p={1}
      >
        <RadarSectionChart
          data={viewerRadar}
          rivalData={user.radar}
          isMini={true}
        />
      </Flex>
    </Flex>
  );
};

export default UserRecommendationCard;
