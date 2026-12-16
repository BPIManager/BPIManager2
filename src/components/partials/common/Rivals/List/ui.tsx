import { formatIIDXId } from "@/utils/common/formatIidxId";
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import { RivalSummaryResult } from "@/types/social/rival";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { getRoleCardStyle } from "@/constants/theme/roleCardStyle";
import { ROLE_ICON } from "@/constants/theme/roleIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import dayjs from "@/lib/dayjs";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const RivalSummaryCard = ({
  rival,
  onClick,
}: {
  rival: RivalSummaryResult;
  onClick: () => void;
}) => {
  const {
    stats,
    radar,
    viewerRadar,
    totalBpi,
    userName,
    profileImage,
    arenaClass,
    iidxId,
    lastUpdated,
  } = rival;

  const winRate =
    stats.totalCount > 0 ? (stats.win / stats.totalCount) * 100 : 0;
  const loseRate =
    stats.totalCount > 0 ? (stats.lose / stats.totalCount) * 100 : 0;
  const drawRate =
    stats.totalCount > 0 ? (stats.draw / stats.totalCount) * 100 : 0;
  const bpiStyle = getBpiColorStyle(totalBpi ?? -15);
  const roleIcon = rival.role ? ROLE_ICON[rival.role.role] : null;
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
      borderColor={!rival.role ? "bpim-border" : undefined}
      _hover={{
        translateY: -1,
        bg: "bpim-surface-2/90",
        borderColor: !rival.role ? "bpim-border" : undefined,
      }}
      className={rival.role ? getRoleCardStyle(rival.role) : undefined}
    >
      <Box
        position="absolute"
        left={0}
        top={0}
        bottom={0}
        w={1}
        opacity={80}
        transition="transform"
        _groupHover={{ scaleY: 110 }}
        style={{ backgroundColor: bpiStyle.bg }}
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

      <Flex flex={1} direction="col" gap={3} minW={0}>
        <Flex w="full" align="center" gap={3}>
          <Box
            asChild
            h={{ base: 8, md: 12 }}
            w={{ base: 8, md: 12 }}
            border
            borderColor="bpim-border"
          >
            <Avatar>
              <AvatarImage src={profileImage ?? ""} />
              <AvatarFallback>{userName.slice(0, 2)}</AvatarFallback>
            </Avatar>
          </Box>
          <Flex flex={1} direction="col" minW={0}>
            <Flex align="center" gap={1.5} minW={0}>
              <Text
                truncate
                fontSize={{ base: "sm", md: "base" }}
                fontWeight="bold"
                color="bpim-text"
              >
                {userName}
              </Text>
              {rival.role && <RoleBadge {...rival.role} />}
            </Flex>
            <Flex align="center" gap={2}>
              <ArenaClassBadge arenaClass={arenaClass} size="sm" />
              <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
                {formatIIDXId(iidxId || "")}
              </Text>
            </Flex>
          </Flex>
          <Box ml="auto" textAlign="right">
            <Text
              display="block"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              Total BPI
            </Text>
            <Text
              fontFamily="mono"
              fontSize={{ base: "base", md: "xl" }}
              fontWeight="bold"
              color="bpim-text"
            >
              {totalBpi?.toFixed(2) ?? "-15.00"}
            </Text>
          </Box>
        </Flex>

        <Flex direction="col" gap={1.5}>
          <Flex justify="between" fontSize="xs" fontWeight="bold">
            <Text color="bpim-primary">WIN: {stats.win}</Text>
            <Text color="bpim-muted">LOSE: {stats.lose}</Text>
          </Flex>

          <Flex
            h={1.5}
            w="full"
            overflow="hidden"
            rounded="full"
            bg="bpim-surface-2/60"
          >
            <Box
              h="full"
              bg="bpim-primary"
              transition="all"
              duration={500}
              style={{ width: `${winRate}%` }}
            />
            <Box
              h="full"
              bg="bpim-overlay"
              transition="all"
              duration={500}
              style={{ width: `${drawRate}%` }}
            />
            <Box
              h="full"
              bg="bpim-danger"
              transition="all"
              duration={500}
              style={{ width: `${loseRate}%` }}
            />
          </Flex>

          <Flex
            justify="between"
            fontSize="2xs"
            fontWeight="bold"
            color="bpim-muted"
          >
            <span>{winRate.toFixed(1)}% Win</span>
            <span>{stats.totalCount} Songs</span>
          </Flex>

          {lastUpdated && (
            <Text fontSize="2xs" color="bpim-muted">
              最終更新: {dayjs(lastUpdated).fromNow()}
            </Text>
          )}
        </Flex>
      </Flex>

      <Flex
        h={{ base: 22.5, sm: 27.5, md: 32.5 }}
        w={{ base: 22.5, sm: 27.5, md: 32.5 }}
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
        <RadarSectionChart data={viewerRadar} rivalData={radar} isMini={true} />
      </Flex>
    </Flex>
  );
};

export default RivalSummaryCard;
