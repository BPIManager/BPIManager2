import dayjs from "@/lib/dayjs";
import { SITE_URL } from "@/constants/site/url";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { renderTotalBpiImage } from "@/lib/share/totalBpi";
import { previousVersionOf } from "@/lib/elementTendency/versions";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useTotalBpiStats } from "@/hooks/stats/useCurrentTotalBpi";
import { useTotalBpiHistory } from "@/hooks/stats/useTotalBPIHistory";
import type { IIDXVersion } from "@/types/iidx/version";
import type {
  TopPeriod,
  TotalBpiShareInput,
  TotalBpiSharePanel,
} from "@/types/share/totalBpi";
import type { ThemeId } from "@/types/ui/theme";
import { diffOfShown, growthSince } from "@/utils/stats/totalBpiGrowth";
import {
  resolveTotalBpiScope,
  totalBpiScopeLabel,
} from "@/utils/stats/totalBpiScope";
import {
  dayBefore,
  periodStart,
  signedBpi,
  topSongs,
} from "@/utils/share/totalBpiShare";
import { useRenderedImage } from "./useRenderedImage";

/** 期間を選べるのは今の作品だけ */
export const topPeriodsOf = (version: string): TopPeriod[] =>
  version === latestVersion ? ["version", "month", "week"] : ["version"];

function useLevel(userId: string | undefined, version: string, level: string) {
  const scope = resolveTotalBpiScope([level], []);
  const older = previousVersionOf(version as IIDXVersion) ?? "";
  const now = useTotalBpiStats(userId, version, undefined, scope);
  const history = useTotalBpiHistory(userId, version, scope);
  const final = useTotalBpiStats(
    older ? userId : undefined,
    older,
    undefined,
    scope,
  );
  const stats = now.stats?.playedCount ? now.stats : undefined;
  return {
    scope,
    stats,
    history: history.history ?? [],
    versionGrowth:
      stats && final.stats?.playedCount
        ? diffOfShown(stats.totalBpi, final.stats.totalBpi)
        : undefined,
    isLoading: now.isLoading || history.isLoading || final.isLoading,
    isError: !!(now.isError || history.isError || final.isError),
  };
}
type Level = ReturnType<typeof useLevel>;

interface Options {
  /** 面を開くまでは取らない（undefined） */
  userId: string | undefined;
  version: string;
  period: TopPeriod;
  userName: string | null;
  theme: ThemeId;
}

/** ☆11 と ☆12 の総合BPIをシェアする画像と投稿文 */
export function useTotalBpiShare({
  userId,
  version,
  period,
  userName,
  theme,
}: Options) {
  const { t, tFormat } = useTranslation();
  const levels = [
    { tone: "complement" as const, ...useLevel(userId, version, "11") },
    { tone: "base" as const, ...useLevel(userId, version, "12") },
  ];
  const isLoading = levels.some((l) => l.isLoading);
  const isDataError = levels.some((l) => l.isError);
  const since = periodStart(period);

  const growthOf = (level: Level, of: TopPeriod) => {
    const start = periodStart(of);
    return start === null
      ? level.versionGrowth
      : growthSince(level.history, dayBefore(start));
  };
  const shown = (growth: number | undefined) =>
    growth === undefined ? "-" : signedBpi(growth);

  const toPanel = (level: (typeof levels)[number]): TotalBpiSharePanel => ({
    tone: level.tone,
    label: tFormat("dashboard.currentBpi.label", {
      scope: totalBpiScopeLabel(level.scope),
    }),
    bpi: level.stats?.totalBpi ?? null,
    trail: level.history.map((d) => ({
      time: new Date(d.date).getTime(),
      bpi: d.totalBpi,
    })),
    stats: [
      ...(version === latestVersion
        ? [
            {
              label: t("dashboard.hero.sinceMonth"),
              value: shown(growthOf(level, "month")),
            },
          ]
        : []),
      {
        label: t("dashboard.hero.sincePrevVersion"),
        value: shown(level.versionGrowth),
      },
      {
        label: t("dashboard.currentBpi.estimatedRank"),
        value: level.stats
          ? `${level.stats.estimatedRank}${t("dashboard.currentBpi.rankUnit")}`
          : "-",
      },
    ],
    songs: topSongs(level.history, since),
  });

  const input: TotalBpiShareInput | null =
    userId && !isLoading && !isDataError
      ? {
          theme,
          date: dayjs().tz().format("YYYY.MM.DD"),
          userName,
          songsLabel: t(`share.top.${period}`),
          emptyLabel: t("share.top.empty"),
          panels: levels.map(toPanel),
        }
      : null;
  const image = useRenderedImage(input, renderTotalBpiImage);

  const profileUrl = `${SITE_URL}/users/${userId}`;
  const text = [
    t("dashboard.hero.total"),
    ...levels.flatMap((level) => {
      if (!level.stats) return [];
      const growth = growthOf(level, period);
      const versus =
        growth === undefined
          ? ""
          : ` (${t(`share.versus.${period}`)}${signedBpi(growth)})`;
      return `${totalBpiScopeLabel(level.scope)} ${level.stats.totalBpi.toFixed(2)}${versus}`;
    }),
    "#BPIM2 #IIDX",
    profileUrl,
  ].join("\n");

  return {
    text,
    profileUrl,
    url: image.url,
    blob: image.blob,
    isRendering: isLoading || image.isRendering,
    isError: isDataError || image.isError,
  };
}
