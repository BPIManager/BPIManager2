import { useMemo, useState } from "react";
import dayjs from "@/lib/dayjs";
import { MIN_GAP } from "@/lib/bpi/gapCauses";
import { previousVersionOf } from "@/lib/elementTendency/versions";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { HERO_LEVELS } from "@/constants/dashboard/heroLevels";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useHeldData } from "@/hooks/common/useHeldData";
import {
  useActiveDates,
  useTotalBpiStats,
} from "@/hooks/stats/useCurrentTotalBpi";
import { useTotalBpiHistory } from "@/hooks/stats/useTotalBPIHistory";
import type { IIDXVersion } from "@/types/iidx/version";
import { diffOfShown, growthSince } from "@/utils/stats/totalBpiGrowth";
import { resolveTotalBpiScope } from "@/utils/stats/totalBpiScope";

const dayOf = (d: string) => dayjs(d).format("YYYY-MM-DD");

/** 比べる前のバージョン。選んでいなければ 1 つ前の作品 */
export const olderVersionOf = (version: string, compareVersion: string) =>
  compareVersion || previousVersionOf(version as IIDXVersion) || "";

/** ダッシュボードの一番上に出す総合BPIと、比べる相手との差 */
export function useTotalBpiHero(userId: string) {
  const { version, compareVersion, levels, diffs, setLevels } =
    useStatsFilter();
  const scope = resolveTotalBpiScope(levels, diffs);
  const older = olderVersionOf(version, compareVersion);

  const latest = useTotalBpiStats(userId, version, undefined, scope);
  const { data: stats, isStale } = useHeldData(
    latest.stats,
    latest.isLoading,
    userId,
  );
  const total = useTotalBpiHistory(userId, version, scope);
  // 取り直す間も前の推移を出しておき、そこから線の高さを動かす
  const { data: history } = useHeldData(total.history, total.isLoading, userId);
  const final = useTotalBpiStats(
    older ? userId : undefined,
    older,
    undefined,
    scope,
  );

  const versionKey = `${version}:${compareVersion}`;
  const [picked, setPicked] = useState<{ key: string; date: string } | null>(
    null,
  );
  const selectedDate = picked?.key === versionKey ? picked.date : null;
  const { dates } = useActiveDates(userId, version);
  const { dates: olderDates } = useActiveDates(
    compareVersion ? userId : undefined,
    compareVersion,
  );
  const ownDates = useMemo(() => dates.map(dayOf).sort(), [dates]);
  const aMonthAgo = dayjs().subtract(1, "month").format("YYYY-MM-DD");
  const compareDate =
    selectedDate ?? ownDates.findLast((d) => d <= aMonthAgo) ?? null;

  // 今のバージョンに無い日は、比較に選んだバージョンの日
  const isOlderDate = !!selectedDate && !ownDates.includes(selectedDate);
  const olderAt = useTotalBpiStats(
    isOlderDate ? userId : undefined,
    compareVersion,
    selectedDate ?? undefined,
    scope,
  );

  const now = latest.stats?.totalBpi;
  const versus = (before: number | undefined) =>
    now === undefined || before === undefined
      ? undefined
      : diffOfShown(now, before);
  const monthStart = dayjs().startOf("month");
  const lastDayOfPrevMonth = monthStart.subtract(1, "day").format("YYYY-MM-DD");

  const month = useHeldData(
    growthSince(total.history, lastDayOfPrevMonth),
    total.isLoading,
    userId,
  );
  const versionDiff = useHeldData(
    versus(final.stats?.playedCount ? final.stats.totalBpi : undefined),
    latest.isLoading || final.isLoading,
    userId,
  );
  const date = useHeldData(
    isOlderDate
      ? versus(olderAt.stats?.totalBpi)
      : compareDate
        ? growthSince(total.history, compareDate)
        : undefined,
    isOlderDate ? latest.isLoading || olderAt.isLoading : total.isLoading,
    userId,
  );

  const last = history?.at(-1);
  const trail = useMemo(
    () =>
      history?.map((d) => ({
        time: new Date(d.date).getTime(),
        bpi: d.totalBpi,
      })),
    [history],
  );

  return {
    stats,
    isStale,
    scope,
    version,
    trail,
    hasGap: !!last && last.totalBpi - last.rawTotalBpi >= MIN_GAP,
    level: {
      index: HERO_LEVELS.findIndex((l) => l.join() === scope.levels.join()),
      onChange: (i: number) => setLevels(HERO_LEVELS[i]),
    },
    growth: {
      /** 月初からの差は、今の作品のときだけ意味がある */
      month: version === latestVersion ? { value: month.data } : undefined,
      version: older ? { value: versionDiff.data } : undefined,
      date: { value: date.data },
    },
    compare: {
      version: compareVersion,
      date: compareDate,
      selectedDate,
      dates: [...new Set([...ownDates, ...olderDates.map(dayOf)])],
      onSelect: (d: string | null) =>
        setPicked(d ? { key: versionKey, date: d } : null),
    },
  };
}

export type TotalBpiHero = ReturnType<typeof useTotalBpiHero>;
