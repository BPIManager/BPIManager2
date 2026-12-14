"use client";

import { useEffect, useRef, useCallback, useMemo } from "react";
import { List, useListRef } from "react-window";
import type { RowComponentProps } from "react-window";
import { useGlobalRanking } from "@/hooks/stats/useGlobalRanking";
import RankingRow from "./row";
import RankingFilters from "./Filters";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { useRouter } from "next/router";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { Info } from "lucide-react";
import type { RankingEntry } from "@/types/users/ranking";
import { useState } from "react";
import SongRankingList from "./SongRankingList";
import TowerRanking from "./TowerRanking";
import TopRankersRanking from "./TopRankersRanking";
import { TOP_RANKER_VERSIONS } from "@/constants/iidx/topRankerAreas";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { useUser } from "@/contexts/users/UserContext";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { Trophy as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import GlobalRankingContainerSkeleton from "./skeleton";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

const ITEM_SIZE = 58;

interface RowData {
  rankings: RankingEntry[];
  onRowClick: (userId: string) => void;
}

const VirtualRow = ({
  index,
  style,
  ariaAttributes,
  rankings,
  onRowClick,
}: RowComponentProps<RowData>) => {
  const entry = rankings[index];
  return (
    <div
      style={{
        ...style,
        paddingLeft: 8,
        paddingRight: 8,
        paddingTop: 3,
        paddingBottom: 3,
      }}
      {...ariaAttributes}
    >
      <RankingRow entry={entry} onClick={onRowClick} />
    </div>
  );
};

const GlobalRankingContainer = () => {
  const router = useRouter();
  const { user, isLoading: isCredentialLoading } = useUser();
  const { t } = useTranslation();

  const radarCategories = [
    { value: "totalBpi", label: t("ranking.category.totalBpi") },
    { value: "notes", label: t("ranking.category.notes") },
    { value: "chord", label: t("ranking.category.chord") },
    { value: "peak", label: t("ranking.category.peak") },
    { value: "charge", label: t("ranking.category.charge") },
    { value: "scratch", label: t("ranking.category.scratch") },
    { value: "soflan", label: t("ranking.category.soflan") },
    { value: "songs", label: t("ranking.category.songs") },
    { value: "iidxTower", label: t("ranking.category.iidxTower") },
    { value: "topRankers", label: t("ranking.category.topRankers") },
  ];
  const version = (router.query.version as string) || latestVersion;
  const category = (router.query.category as string) || "totalBpi";
  const isSongsCategory = category === "songs";
  const isTowerCategory = category === "iidxTower";
  const isTopRankersCategory = category === "topRankers";
  const hasTopRankers = (TOP_RANKER_VERSIONS as readonly string[]).includes(
    version,
  );
  // 自前でデータ取得するカテゴリ（グローバルランキングAPIは叩かない）
  const hasOwnData = isSongsCategory || isTowerCategory || isTopRankersCategory;
  const isRadarCategory = category !== "totalBpi" && !hasOwnData;
  const isLatestVersion = version === latestVersion;
  const isTotalBpiCategory = category === "totalBpi";

  const filterArea = isTotalBpiCategory
    ? (router.query.area as string) || ""
    : "";
  const filterArenaClass = isTotalBpiCategory
    ? (router.query.arenaClass as string) || ""
    : "";

  const { data, isLoading, isError } = useGlobalRanking(
    version,
    hasOwnData ? "totalBpi" : category,
    filterArea || undefined,
    filterArenaClass || undefined,
  );
  const listRef = useListRef(null);
  const hasScrolled = useRef(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    hasScrolled.current = false;
  }, [version, category, filterArea, filterArenaClass]);

  useEffect(() => {
    if (data && !hasScrolled.current) {
      const selfIndex = data.rankings.findIndex((e) => e.isSelf);
      if (selfIndex >= 0) {
        hasScrolled.current = true;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            listRef.current?.scrollToRow({ index: selfIndex, align: "center" });
          });
        });
      }
    }
  }, [data, listRef]);

  const handleVersionChange = (v: string) => {
    const newVersion = v;
    const isNewVersionLatest = newVersion === latestVersion;
    const keepCategory =
      category === "songs" ||
      isNewVersionLatest ||
      category === "totalBpi" ||
      (category === "topRankers" &&
        (TOP_RANKER_VERSIONS as readonly string[]).includes(newVersion));
    router.push(
      {
        query: {
          ...router.query,
          version: newVersion,
          category: keepCategory ? category : "totalBpi",
        },
      },
      undefined,
      { shallow: true },
    );
  };

  const handleCategoryChange = (c: string) => {
    const newQuery: Record<string, string> = {
      ...(router.query as Record<string, string>),
      category: c,
    };
    // area は totalBpi（県名）と topRankers（pref_id）で意味が異なるため、カテゴリ切替では必ず消す
    delete newQuery.area;
    delete newQuery.arenaClass;
    delete newQuery.levels;
    delete newQuery.difficulties;
    router.push({ query: newQuery }, undefined, { shallow: true });
  };

  const handleAreaChange = (v: string) => {
    router.push(
      {
        query: {
          ...router.query,
          area: v === "all" ? undefined : v,
        },
      },
      undefined,
      { shallow: true },
    );
  };

  const handleArenaClassChange = (v: string) => {
    router.push(
      {
        query: {
          ...router.query,
          arenaClass: v === "all" ? undefined : v,
        },
      },
      undefined,
      { shallow: true },
    );
  };

  const handleRowClick = useCallback((userId: string) => {
    setSelectedUserId(userId);
    setIsModalOpen(true);
  }, []);

  const rowProps: RowData = useMemo(
    () => ({ rankings: data?.rankings ?? [], onRowClick: handleRowClick }),
    [data?.rankings, handleRowClick],
  );

  if (!hasOwnData && isLoading) {
    return (
      <>
        <PageHeading
          icon={PageHeadingIcon}
          title={t("page.ranking.title")}
          description={t("page.ranking.desc")}
        />
        <PageContainer>
          <GlobalRankingContainerSkeleton />
        </PageContainer>
      </>
    );
  }

  const totalCount = data?.totalCount ?? 0;
  const selfRank = data?.selfRank ?? 0;
  const viewerRadar = data?.viewerRadar ?? {};

  if (!user && !isCredentialLoading) {
    return <LoginRequiredCard />;
  }

  if (!hasOwnData && isError) {
    return (
      <>
        <PageHeading
          icon={PageHeadingIcon}
          title={t("page.ranking.title")}
          description={t("page.ranking.desc")}
        />
        <PageContainer>
          <FetchErrorState error={isError} />
        </PageContainer>
      </>
    );
  }

  if (!hasOwnData && !data) return null;

  return (
    <>
      <PageHeading
        icon={PageHeadingIcon}
        title={t("page.ranking.title")}
        description={t("page.ranking.desc")}
      />
      <PageContainer>
        <RankingFilters
          version={{ value: version, onChange: handleVersionChange }}
          category={{
            value: category,
            onChange: handleCategoryChange,
            options: radarCategories,
            isLatestVersion,
            hasTopRankers,
          }}
          areaArenaFilter={
            isTotalBpiCategory
              ? {
                  area: filterArea,
                  onAreaChange: handleAreaChange,
                  arenaClass: filterArenaClass,
                  onArenaClassChange: handleArenaClassChange,
                }
              : undefined
          }
        />

        {isTopRankersCategory ? (
          <TopRankersRanking version={version} />
        ) : isTowerCategory ? (
          <TowerRanking version={version} />
        ) : isSongsCategory ? (
          <>
            <Inline
              borderColor="amber-soft"
              background="amber-soft"
              textSize="xs"
              foreground="amber-400"
              gap="md"
              align="start"
              radius="lg"
              border="default"
              paddingX="lg"
              paddingY="md"
              marginBottom="lg"
            >
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{t("ranking.songs.delayNotice")}</span>
            </Inline>
            <SongRankingList version={version} />
          </>
        ) : (
          <>
            {isRadarCategory && isLatestVersion && (
              <Inline
                borderColor="amber-soft"
                background="amber-soft"
                textSize="xs"
                foreground="amber-400"
                gap="md"
                align="start"
                radius="lg"
                border="default"
                paddingX="lg"
                paddingY="md"
                marginBottom="lg"
              >
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{t("ranking.radar.delayNotice")}</span>
              </Inline>
            )}

            {selfRank > 0 && (
              <div className="rounded-xl border border-bpim-muted/20 bg-bpim-overlay/40 p-4 shadow-sm mb-4">
                <Inline gap="none" align="center" justify="between">
                  <div>
                    <Text as="p" variant="inherit" size="base" color="muted">
                      {t("ranking.selfRank.outOf")}
                      {totalCount}
                      {t("ranking.selfRank.people")}
                    </Text>
                  </div>
                  <Text as="div" variant="inherit" align="right">
                    <Text variant="supporting">
                      {t("ranking.selfRank.label")}
                    </Text>
                    <Text
                      as="div"
                      variant="inherit"
                      family="mono"
                      size="xl"
                      weight="bold"
                      color="text"
                    >
                      <Text variant="inherit" color="primary">
                        {selfRank}
                      </Text>
                      <Text variant="inherit" size="sm" marginStart="micro">
                        {t("ranking.selfRank.suffix")}
                      </Text>
                    </Text>
                  </Text>
                </Inline>
              </div>
            )}

            <List
              listRef={listRef}
              rowComponent={VirtualRow}
              rowCount={rowProps.rankings.length}
              rowHeight={ITEM_SIZE}
              rowProps={rowProps}
              defaultHeight={500}
              overscanCount={5}
              className="rounded-xl border border-bpim-border"
              style={{
                height: `calc(100svh - ${isTotalBpiCategory ? 440 : 380}px)`,
                minHeight: "350px",
              }}
            />

            {selectedUserId && (
              <RivalComparisonModal
                rivalId={selectedUserId}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                viewerRadar={viewerRadar}
              />
            )}
          </>
        )}
      </PageContainer>
    </>
  );
};

export default GlobalRankingContainer;
