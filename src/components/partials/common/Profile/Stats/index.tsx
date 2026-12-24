"use client";

import { useState, useMemo } from "react";
import DisclosureChevron from "@/components/ui/complex/navigation/disclosure-chevron/disclosure-chevron";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import BpiHistoryTable from "./bpiTable";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import ProfileStats, {
  type ProfileStat,
} from "@/components/ui/complex/user/profile-stats/profile-stats";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AreaRankBadge } from "@/components/ui/area-rank-badge";
import { useStaticProfile } from "@/contexts/profile/ProfileContext";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import dayjs from "@/lib/dayjs";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const ProfileStatsSection = () => {
  const { profile } = useStaticProfile();
  const [historyOpen, setHistoryOpen] = useState(false);
  const { t } = useTranslation();

  const current = profile.stats[0] ?? null;

  const allTimeBest = useMemo(() => {
    const order = ARENA_RANK_ORDER as readonly string[];
    return profile.stats.reduce<{
      arenaClass: string;
      version: string;
      at: Date | string | null;
    } | null>((best, stat) => {
      if (!stat.bestArenaClass) return best;
      if (
        !best ||
        order.indexOf(stat.bestArenaClass) < order.indexOf(best.arenaClass)
      )
        return {
          arenaClass: stat.bestArenaClass,
          version: stat.version,
          at: stat.bestArenaClassAt ?? null,
        };
      return best;
    }, null);
  }, [profile.stats]);

  const bestBadge = allTimeBest ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Box cursor="default" display="flex">
            <ArenaClassBadge arenaClass={allTimeBest.arenaClass} />
          </Box>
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
    "-"
  );

  const stats: ProfileStat[] = [
    {
      key: "arena",
      label: t("profile.sidebar.arenaClass"),
      shortLabel: t("profile.sidebar.arenaClassShort"),
      value: (
        <>
          <ArenaClassBadge arenaClass={current?.arenaClass} />
          <Text tone="muted">/</Text>
          {bestBadge}
        </>
      ),
    },
  ];
  if (current) {
    stats.push(
      {
        key: "area",
        label: t("profile.sidebar.area"),
        value: (
          <>
            {current.area ?? "-"}
            {profile.areaRank && (
              <AreaRankBadge
                area={profile.areaRank.area}
                areaRank={profile.areaRank.areaRank}
                totalInArea={profile.areaRank.totalInArea}
                showTotal={false}
              />
            )}
          </>
        ),
      },
      {
        key: "grade",
        label: t("profile.sidebar.grade"),
        shortLabel: t("profile.sidebar.gradeShort"),
        value: `${current.gradeSp || "-"} / ${
          current.gradeDp && current.gradeDp !== "---" ? current.gradeDp : "-"
        }`,
      },
    );
  }

  return (
    <ProfileStats
      main={{
        key: "bpi",
        label: t("profile.sidebar.totalBpi"),
        value:
          current?.totalBpi != null ? (
            <RollingNumber value={current.totalBpi.toFixed(2)} />
          ) : (
            "N/A"
          ),
        gauge: (
          <SegmentGauge
            size="sm"
            segments={50}
            value={(current?.totalBpi ?? 0) / 100}
          />
        ),
      }}
      stats={stats}
      footer={
        <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
          <Flex align="center" justify="between" gap={2} padX="md" padY="xs">
            <Surface
              asChild
              align="center"
              gap={1}
              padX="xs"
              padY="xs"
              textStyle="bodyStrong"
              tone="muted"
              variant="ghost"
              interactive
              display="flex"
            >
              <CollapsibleTrigger>
                <span>{t("profile.sidebar.versionHistory")}</span>
                <DisclosureChevron open={historyOpen} />
              </CollapsibleTrigger>
            </Surface>
            {current?.updatedAt && (
              <Text textStyle="body" tone="muted">
                {t("profile.sidebar.lastUpdated")}
                {dayjs(current.updatedAt).format("YYYY-MM-DD HH:mm")}
              </Text>
            )}
          </Flex>
          <Box asChild padX="md" padB="md">
            <CollapsibleContent>
              <BpiHistoryTable stats={profile.stats} />
            </CollapsibleContent>
          </Box>
        </Collapsible>
      }
    />
  );
};

export default ProfileStatsSection;
