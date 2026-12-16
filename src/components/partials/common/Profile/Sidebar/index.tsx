"use client";

import { useState, useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import BpiHistoryTable from "./bpiTable";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import PrivateAccountBadge from "@/components/ui/complex/user/private-account-badge/private-account-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AreaRankBadge } from "@/components/ui/area-rank-badge";
import FollowSection from "@/components/partials/common/FollowSection";
import ForceUnfollowMenu from "@/components/partials/common/ForceUnfollowMenu";
import FollowStats from "./followCount";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import { XIcon } from "@/components/partials/common/Auth/Buttons";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import { useStaticProfile } from "@/contexts/profile/ProfileContext";
import {
  ChevronDown,
  ExternalLink,
  Coffee,
  Fish,
  Code2,
  Trophy,
  Sparkle,
} from "lucide-react";
import dayjs from "@/lib/dayjs";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

type RoleKey = "coffee" | "saba" | "iidx" | "developer" | "pro";

const ROLE_HEADER: Record<RoleKey, { from: string; Icon: typeof Coffee }> = {
  coffee: { from: "#f59e0b40", Icon: Coffee },
  saba: { from: "#22d3ee40", Icon: Fish },
  iidx: { from: "#a78bfa40", Icon: Sparkle },
  developer: { from: "#34d39940", Icon: Code2 },
  pro: { from: "#facc1540", Icon: Trophy },
};

const ProfileSideBar = ({
  onFollowToggle,
  isUpdating = false,
  onRelationshipChange,
}: {
  onFollowToggle?: () => void;
  isUpdating?: boolean;
  onRelationshipChange?: () => void;
}) => {
  const { profile } = useStaticProfile();
  const [historyOpen, setHistoryOpen] = useState(false);
  const { t } = useTranslation();

  const roleKey = profile.role?.role as RoleKey | undefined;
  const roleHeader = roleKey ? ROLE_HEADER[roleKey] : undefined;
  const RoleIcon = roleHeader?.Icon;

  const current = profile.stats[0] ?? null;
  const hasDetails = current != null;

  const allTimeBest = useMemo(() => {
    const order = ARENA_RANK_ORDER as readonly string[];
    return profile.stats.reduce<{
      arenaClass: string;
      version: string;
      at: Date | string | null;
    } | null>((best, stat) => {
      if (!stat.bestArenaClass) return best;
      if (!best)
        return {
          arenaClass: stat.bestArenaClass,
          version: stat.version,
          at: stat.bestArenaClassAt ?? null,
        };
      return order.indexOf(stat.bestArenaClass) < order.indexOf(best.arenaClass)
        ? {
            arenaClass: stat.bestArenaClass,
            version: stat.version,
            at: stat.bestArenaClassAt ?? null,
          }
        : best;
    }, null);
  }, [profile.stats]);

  return (
    <Box
      overflow="hidden"
      rounded="2xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg/60"
      shadow="xl"
      backdropBlur="md"
      position={{ lg: "sticky" }}
      top={{ lg: 20 }}
    >
      <Box
        position="relative"
        h={20}
        overflow="hidden"
        style={
          roleHeader
            ? {
                background: `linear-gradient(to bottom right, ${roleHeader.from}, var(--color-bpim-surface-2), var(--color-bpim-overlay))`,
              }
            : undefined
        }
      >
        {!roleHeader && (
          <Box position="absolute" inset={0} bg="bpim-primary/20" />
        )}
        {RoleIcon && (
          <Box
            asChild
            position="absolute"
            right={-4}
            bottom={-4}
            h={28}
            w={28}
            rotate="[-15deg]"
            opacity="[0.08]"
          >
            <RoleIcon />
          </Box>
        )}
      </Box>
      <Flex
        position="relative"
        z={10}
        mt={-10}
        align="end"
        justify="between"
        px={4}
      >
        <Box
          asChild
          h={20}
          w={20}
          shrink={0}
          border={4}
          borderColor="bpim-bg"
          shadow="lg"
        >
          <Avatar>
            <AvatarImage src={profile.profileImage ?? undefined} />
            <Box asChild fontSize="2xl">
              <AvatarFallback>{profile.userName?.slice(0, 2)}</AvatarFallback>
            </Box>
          </Avatar>
        </Box>
        <Flex align="center" gap={2} pb={1}>
          <Box
            asChild
            h={8}
            w="auto"
            minW={25}
            px={4}
            fontSize="sm"
            fontWeight="bold"
          >
            <FollowSection
              userId={profile.userId}
              isUpdating={isUpdating}
              relationship={profile.relationship}
              onToggle={onFollowToggle}
            />
          </Box>
          <ForceUnfollowMenu
            userId={profile.userId}
            relationship={profile.relationship}
            onSuccess={onRelationshipChange}
          />
        </Flex>
      </Flex>

      <Flex direction="col" gap={3} px={4} pb={5} pt={3}>
        <Flex direction="col" gap={0.5}>
          <Flex align="center" gap={2}>
            <Text
              as="h2"
              fontSize="xl"
              fontWeight="extrabold"
              leading="tight"
              color="bpim-text"
            >
              {profile.userName}
            </Text>
            {!profile.isPublic && <PrivateAccountBadge />}
            {profile.role && (
              <RoleBadge {...profile.role} variant="full" size="small" />
            )}
          </Flex>
          <Flex
            direction="row"
            gap={4}
            fontSize={{ base: "xs", lg: "2xs" }}
            color="bpim-muted"
          >
            {profile.iidxId && (
              <Box
                as="form"
                method="post"
                action={`https://p.eagate.573.jp/game/2dx/${latestVersion}/rival/rival_search.html#rivalsearch`}
                target="_blank"
                rel="noopener noreferrer"
                display="contents"
              >
                <input
                  type="hidden"
                  name="iidxid"
                  value={profile.iidxId.replace(/\D/g, "")}
                />
                <input type="hidden" name="mode" value="1" />
                <Flex
                  as="button"
                  type="submit"
                  align="center"
                  gap={1}
                  cursor="pointer"
                  color="bpim-primary"
                  _hover={{ underline: true }}
                >
                  IIDX: {formatIIDXId(profile.iidxId)}
                  <Box as={ExternalLink} h={3} w={3} />
                </Flex>
              </Box>
            )}
            {profile.xId && (
              <Flex
                as="a"
                href={`https://x.com/${profile.xId}`}
                target="_blank"
                rel="noopener noreferrer"
                align="center"
                gap={1}
                color="bpim-primary"
                _hover={{ underline: true }}
              >
                <Box asChild h={3} w={3} fill="current">
                  <XIcon />
                </Box>
                <span>@{profile.xId}</span>
                <Box as={ExternalLink} h={3} w={3} />
              </Flex>
            )}
          </Flex>
        </Flex>

        {profile.profileText && (
          <Text
            as="p"
            whitespace="pre-wrap"
            fontSize="sm"
            leading="normal"
            color="bpim-text"
          >
            {profile.profileText}
          </Text>
        )}

        <FollowStats userId={profile.userId} follows={profile.follows} />

        <Box asChild bg="bpim-surface-2/60">
          <Separator />
        </Box>

        <Flex
          direction="col"
          gap={0}
          rounded="xl"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
          overflow="hidden"
        >
          <Flex align="center" justify="between" px={4} py={3}>
            <Flex direction="col" gap={1.5}>
              <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                {t("profile.sidebar.currentArenaClass")}
              </Text>
              <ArenaClassBadge arenaClass={current?.arenaClass} contained />
            </Flex>
            <Flex direction="col" align="end" gap={0.5}>
              <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                {t("profile.sidebar.totalBpi")}
              </Text>
              <Text
                fontFamily="mono"
                fontSize="2xl"
                fontWeight="black"
                leading="none"
                color="bpim-primary"
              >
                {current?.totalBpi?.toFixed(2) ?? "N/A"}
              </Text>
            </Flex>
          </Flex>

          {hasDetails && (
            <Grid
              cols={3}
              align="stretch"
              divideX
              divideColor="bpim-border"
              borderT
              borderColor="bpim-border"
            >
              {allTimeBest ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Flex
                        h="full"
                        direction="col"
                        align="center"
                        justify="center"
                        gap={1}
                        px={2}
                        py={2.5}
                        cursor="default"
                      >
                        <Text
                          fontSize="2xs"
                          fontWeight="bold"
                          color="bpim-muted"
                        >
                          {t("profile.sidebar.allTimeBest")}
                        </Text>
                        <ArenaClassBadge
                          arenaClass={allTimeBest.arenaClass}
                          size="sm"
                        />
                      </Flex>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <Text fontFamily="mono" textAlign="center">
                        IIDX {allTimeBest.version}
                        {allTimeBest.at
                          ? ` · ${dayjs(allTimeBest.at).format("YYYY-MM-DD")}`
                          : ""}
                        <br />
                        <small>{t("profile.sidebar.bestClassNote")}</small>
                      </Text>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <div />
              )}
              <Flex
                h="full"
                direction="col"
                align="center"
                justify="center"
                gap={1}
                px={2}
                py={2.5}
              >
                <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                  {t("profile.sidebar.area")}
                </Text>
                <Text fontSize="xs" leading="none" color="bpim-text">
                  {current?.area ?? "-"}
                </Text>
                {profile.areaRank && (
                  <AreaRankBadge
                    area={profile.areaRank.area}
                    areaRank={profile.areaRank.areaRank}
                    totalInArea={profile.areaRank.totalInArea}
                  />
                )}
              </Flex>
              <Flex
                h="full"
                direction="col"
                align="center"
                justify="center"
                gap={1}
                px={2}
                py={2.5}
              >
                <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                  {t("profile.sidebar.grade")}
                </Text>
                <Text fontSize="xs" color="bpim-text">
                  {current?.gradeSp ? `${current.gradeSp}` : "-"}
                  &nbsp;/&nbsp;
                  {current?.gradeDp && current.gradeDp !== "---"
                    ? `${current.gradeDp}`
                    : "-"}
                </Text>
              </Flex>
            </Grid>
          )}
        </Flex>

        <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
          <Flex
            asChild
            w="full"
            align="center"
            justify="between"
            rounded="lg"
            px={3}
            py={2}
            fontSize="xs"
            fontWeight="bold"
            color="bpim-muted"
            transition="colors"
            _hover={{ bg: "bpim-overlay" }}
          >
            <CollapsibleTrigger>
              <span>{t("profile.sidebar.versionHistory")}</span>
              <Box
                as={ChevronDown}
                h={4}
                w={4}
                transition="transform"
                duration={200}
                rotate={historyOpen ? 180 : undefined}
              />
            </CollapsibleTrigger>
          </Flex>
          <Box asChild pt={2}>
            <CollapsibleContent>
              <BpiHistoryTable stats={profile.stats} />
            </CollapsibleContent>
          </Box>
        </Collapsible>
        {profile.stats[0]?.updatedAt && (
          <Text
            as="p"
            mt={3}
            textAlign="center"
            fontSize="xs"
            color="bpim-muted/60"
          >
            {t("profile.sidebar.lastUpdated")}
            {dayjs(profile.stats[0].updatedAt).format("YYYY-MM-DD HH:mm:ss")}
          </Text>
        )}
      </Flex>
    </Box>
  );
};

export default ProfileSideBar;
