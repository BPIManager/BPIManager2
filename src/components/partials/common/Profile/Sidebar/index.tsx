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
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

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
    <Surface
      variant="floating"
      overflow="hidden"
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
          <Surface variant="accent" position="absolute" inset={0} />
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
        // eslint-disable-next-line bpim/no-box-visual-props -- アバターをバナーの下端に重ねる
        mt={-10}
        align="end"
        justify="between"
        padX="lg"
      >
        <Box asChild h={20} w={20} shrink={0}>
          <Avatar frame="raised">
            <AvatarImage src={profile.profileImage ?? undefined} />
            <Box asChild textStyle="display">
              <AvatarFallback>{profile.userName?.slice(0, 2)}</AvatarFallback>
            </Box>
          </Avatar>
        </Box>
        <Flex align="center" gap={2} padB="xs">
          <Box asChild h={8} w="auto" minW={25} padX="lg" textStyle="heading">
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

      <Flex direction="col" gap={3} padX="lg" padB="lg" padT="md">
        <Flex direction="col" gap={0.5}>
          <Flex align="center" gap={2}>
            <Text as="h2" textStyle="display" tone="default">
              {profile.userName}
            </Text>
            {!profile.isPublic && <PrivateAccountBadge />}
            {profile.role && (
              <RoleBadge {...profile.role} variant="full" size="small" />
            )}
          </Flex>
          <Flex direction="row" gap={4} textStyle="body" tone="muted">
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
                <TextLink
                  as="button"
                  type="submit"
                  align="center"
                  gap={1}
                  cursor="pointer"
                  tone="primary"
                >
                  IIDX: {formatIIDXId(profile.iidxId)}
                  <Box as={ExternalLink} h={3} w={3} />
                </TextLink>
              </Box>
            )}
            {profile.xId && (
              <TextLink
                href={`https://x.com/${profile.xId}`}
                target="_blank"
                rel="noopener noreferrer"
                align="center"
                gap={1}
                tone="primary"
              >
                <Box asChild h={3} w={3} fill="current">
                  <XIcon />
                </Box>
                <span>@{profile.xId}</span>
                <Box as={ExternalLink} h={3} w={3} />
              </TextLink>
            )}
          </Flex>
        </Flex>

        {profile.profileText && (
          <Text as="p" whitespace="pre-wrap" textStyle="lead" tone="default">
            {profile.profileText}
          </Text>
        )}

        <FollowStats userId={profile.userId} follows={profile.follows} />

        <Separator />

        <Surface display="flex" direction="col" gap={0} overflow="hidden">
          <Flex align="center" justify="between" padX="lg" padY="md">
            <Flex direction="col" gap={1.5}>
              <Text textStyle="label" tone="muted">
                {t("profile.sidebar.currentArenaClass")}
              </Text>
              <ArenaClassBadge arenaClass={current?.arenaClass} contained />
            </Flex>
            <Flex direction="col" align="end" gap={0.5}>
              <Text textStyle="label" tone="muted">
                {t("profile.sidebar.totalBpi")}
              </Text>
              <Text textStyle="display" numeric tone="primary">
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
                        pad="sm"
                        cursor="default"
                      >
                        <Text textStyle="label" tone="muted">
                          {t("profile.sidebar.allTimeBest")}
                        </Text>
                        <ArenaClassBadge
                          arenaClass={allTimeBest.arenaClass}
                          size="sm"
                        />
                      </Flex>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <Text numeric textAlign="center">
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
                pad="sm"
              >
                <Text textStyle="label" tone="muted">
                  {t("profile.sidebar.area")}
                </Text>
                <Text textStyle="body" tone="default">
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
                pad="sm"
              >
                <Text textStyle="label" tone="muted">
                  {t("profile.sidebar.grade")}
                </Text>
                <Text textStyle="body" tone="default">
                  {current?.gradeSp ? `${current.gradeSp}` : "-"}
                  &nbsp;/&nbsp;
                  {current?.gradeDp && current.gradeDp !== "---"
                    ? `${current.gradeDp}`
                    : "-"}
                </Text>
              </Flex>
            </Grid>
          )}
        </Surface>

        <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
          <Flex
            asChild
            w="full"
            align="center"
            justify="between"
            rounded="lg"
            padX="md"
            padY="sm"
            textStyle="bodyStrong"
            tone="muted"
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
          <Box asChild padT="sm">
            <CollapsibleContent>
              <BpiHistoryTable stats={profile.stats} />
            </CollapsibleContent>
          </Box>
        </Collapsible>
        {profile.stats[0]?.updatedAt && (
          <Text as="p" textAlign="center" textStyle="body" tone="muted">
            {t("profile.sidebar.lastUpdated")}
            {dayjs(profile.stats[0].updatedAt).format("YYYY-MM-DD HH:mm:ss")}
          </Text>
        )}
      </Flex>
    </Surface>
  );
};

export default ProfileSideBar;
