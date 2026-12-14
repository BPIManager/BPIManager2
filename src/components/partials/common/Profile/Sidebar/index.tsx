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
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import PrivateAccountBadge from "@/components/partials/common/Badge/PrivateAccountBadge";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <div className="overflow-hidden rounded-2xl border border-bpim-border bg-bpim-bg/60 shadow-xl backdrop-blur-md lg:sticky lg:top-20">
      <div
        className="relative h-20 overflow-hidden"
        style={
          roleHeader
            ? {
                background: `linear-gradient(to bottom right, ${roleHeader.from}, var(--color-bpim-surface-2), var(--color-bpim-overlay))`,
              }
            : undefined
        }
      >
        {!roleHeader && (
          <div className="absolute inset-0 bg-linear-to-br from-bpim-primary/40 via-bpim-surface-2 to-bpim-overlay" />
        )}
        {RoleIcon && (
          <RoleIcon className="absolute -right-4 -bottom-4 h-28 w-28 rotate-[-15deg] opacity-[0.08]" />
        )}
      </div>
      <Inline
        position="relative"
        zIndex="10"
        negativeMarginTop="10"
        gap="none"
        align="end"
        justify="between"
        paddingX="xl"
      >
        <Avatar className="h-20 w-20 shrink-0 border-4 border-bpim-bg shadow-lg">
          <AvatarImage src={profile.profileImage ?? undefined} />
          <AvatarFallback className="text-2xl">
            {profile.userName?.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <Inline paddingBottom="xs" gap="md" align="center">
          <FollowSection
            userId={profile.userId}
            isUpdating={isUpdating}
            relationship={profile.relationship}
            onToggle={onFollowToggle}
            className="h-8 w-auto min-w-25 px-4 text-[13px] font-bold"
          />
          <ForceUnfollowMenu
            userId={profile.userId}
            relationship={profile.relationship}
            onSuccess={onRelationshipChange}
          />
        </Inline>
      </Inline>

      <Stack paddingBottom="2xl" paddingTop="lg" gap="lg" paddingX="xl">
        <Stack gap="micro">
          <Inline gap="md" align="center">
            <Text
              variant="inherit"
              as="h2"
              size="xl"
              weight="extrabold"
              color="text"
              leading="tight"
            >
              {profile.userName}
            </Text>
            {!profile.isPublic && <PrivateAccountBadge />}
            {profile.role && (
              <RoleBadge {...profile.role} variant="full" size="small" />
            )}
          </Inline>
          <Inline
            textSize="12px"
            lgTextSize="10px"
            foreground="muted"
            gap="xl"
            align="stretch"
          >
            {profile.iidxId && (
              <form
                method="post"
                action={`https://p.eagate.573.jp/game/2dx/${latestVersion}/rival/rival_search.html#rivalsearch`}
                target="_blank"
                rel="noopener noreferrer"
                className="contents"
              >
                <input
                  type="hidden"
                  name="iidxid"
                  value={profile.iidxId.replace(/\D/g, "")}
                />
                <input type="hidden" name="mode" value="1" />
                <Button
                  variant="unstyled"
                  type="submit"
                  cursor="pointer"
                  foreground="primary"
                  display="flex"
                  align="center"
                  gap="xs"
                  hoverUnderline
                >
                  IIDX: {formatIIDXId(profile.iidxId)}
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </form>
            )}
            {profile.xId && (
              <Inline asChild align="center" gap="xs">
                <Text
                  href={`https://x.com/${profile.xId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  hoverUnderline
                  variant="inherit"
                  as="a"
                  color="primary"
                >
                  <XIcon className="h-3 w-3 fill-current" />
                  <span>@{profile.xId}</span>
                  <ExternalLink className="h-3 w-3" />
                </Text>
              </Inline>
            )}
          </Inline>
        </Stack>

        {profile.profileText && (
          <Text
            variant="inherit"
            as="p"
            size="13px"
            color="text"
            leading="normal"
            wrap="pre-wrap"
          >
            {profile.profileText}
          </Text>
        )}

        <FollowStats userId={profile.userId} follows={profile.follows} />

        <Separator className="bg-bpim-surface-2/60" />

        <Stack
          overflow="hidden"
          gap="none"
          radius="card"
          border="default"
          surface="subtle"
        >
          <Inline
            gap="none"
            align="center"
            justify="between"
            paddingX="xl"
            paddingY="lg"
          >
            <Stack gap="sm">
              <Text variant="eyebrow">
                {t("profile.sidebar.currentArenaClass")}
              </Text>
              <ArenaClassBadge arenaClass={current?.arenaClass} contained />
            </Stack>
            <Stack gap="micro" align="end">
              <Text variant="eyebrow">{t("profile.sidebar.totalBpi")}</Text>
              <Text
                variant="inherit"
                size="2xl"
                weight="black"
                color="primary"
                leading="none"
                family="mono"
              >
                {current?.totalBpi?.toFixed(2) ?? "N/A"}
              </Text>
            </Stack>
          </Inline>

          {hasDetails && (
            <Grid
              divide="x"
              borderSide="top"
              divideColor="default"
              gap="none"
              align="stretch"
              columns={3}
              border="default"
            >
              {allTimeBest ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Stack
                        height="full"
                        cursor="default"
                        gap="xs"
                        align="center"
                        justify="center"
                        paddingX="md"
                        paddingY="comfortable"
                      >
                        <Text
                          variant="inherit"
                          size="9px"
                          weight="bold"
                          color="muted"
                          tracking="widest"
                          transform="uppercase"
                        >
                          {t("profile.sidebar.allTimeBest")}
                        </Text>
                        <ArenaClassBadge
                          arenaClass={allTimeBest.arenaClass}
                          size="sm"
                        />
                      </Stack>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <Text variant="inherit" align="center" family="mono">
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
              <Stack
                height="full"
                gap="xs"
                align="center"
                justify="center"
                paddingX="md"
                paddingY="comfortable"
              >
                <Text
                  variant="inherit"
                  size="9px"
                  weight="bold"
                  color="muted"
                  tracking="widest"
                  transform="uppercase"
                >
                  {t("profile.sidebar.area")}
                </Text>
                <Text variant="inherit" size="xs" color="text" leading="none">
                  {current?.area ?? "-"}
                </Text>
                {profile.areaRank && (
                  <AreaRankBadge
                    area={profile.areaRank.area}
                    areaRank={profile.areaRank.areaRank}
                    totalInArea={profile.areaRank.totalInArea}
                  />
                )}
              </Stack>
              <Stack
                height="full"
                gap="xs"
                align="center"
                justify="center"
                paddingX="md"
                paddingY="comfortable"
              >
                <Text
                  variant="inherit"
                  size="9px"
                  weight="bold"
                  color="muted"
                  tracking="widest"
                  transform="uppercase"
                >
                  {t("profile.sidebar.grade")}
                </Text>
                <Text variant="inherit" size="xs" color="text">
                  {current?.gradeSp ? `${current.gradeSp}` : "-"}
                  &nbsp;/&nbsp;
                  {current?.gradeDp && current.gradeDp !== "---"
                    ? `${current.gradeDp}`
                    : "-"}
                </Text>
              </Stack>
            </Grid>
          )}
        </Stack>

        <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
          <CollapsibleTrigger className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-bpim-muted transition-colors hover:bg-bpim-overlay">
            <span>{t("profile.sidebar.versionHistory")}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                historyOpen ? "rotate-180" : ""
              }`}
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <BpiHistoryTable stats={profile.stats} />
          </CollapsibleContent>
        </Collapsible>
        {profile.stats[0]?.updatedAt && (
          <Text
            as="p"
            variant="body"
            marginTop="lg"
            align="center"
            color="muted-foreground-60"
          >
            {t("profile.sidebar.lastUpdated")}
            {dayjs(profile.stats[0].updatedAt).format("YYYY-MM-DD HH:mm:ss")}
          </Text>
        )}
      </Stack>
    </div>
  );
};

export default ProfileSideBar;
