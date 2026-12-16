import type { GetServerSideProps } from "next";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import MonthlyReviewView from "@/components/partials/features/MonthlyReview/index";
import PeriodSelector from "@/components/partials/features/MonthlyReview/PeriodSelector";
import LoadingChecklist from "@/components/partials/features/MonthlyReview/LoadingChecklist";
import { StarfieldBackground } from "@/components/ui/starfield-background";
import { useMonthlyReviewBpi } from "@/hooks/stats/useMonthlyReviewBpi";
import { useMonthlyReviewTopSongs } from "@/hooks/stats/useMonthlyReviewTopSongs";
import { useMonthlyReviewActivity } from "@/hooks/stats/useMonthlyReviewActivity";
import { useMonthlyReviewRivals } from "@/hooks/stats/useMonthlyReviewRivals";
import { useMonthlyReviewArena } from "@/hooks/stats/useMonthlyReviewArena";
import { useMonthlyReviewRadarGrowth } from "@/hooks/stats/useMonthlyReviewRadarGrowth";
import { useProfile } from "@/hooks/users/useProfile";
import { useTranslation } from "@/hooks/common/useTranslation";
import ShareFab from "@/components/partials/features/MonthlyReview/ShareFab";
import { ShareDrawerProvider } from "@/components/partials/features/MonthlyReview/ShareFab/context";
import { periodHeadingOf } from "@/lib/monthly-review/period";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import {
  parseOgpSections,
  type OgpSectionKey,
} from "@/lib/monthly-review/ogpSections";
import { buildOgpImageUrl } from "@/lib/monthly-review/ogpUrl";
import { useRouter } from "next/router";
import Link from "next/link";
import { ArrowLeft, User } from "lucide-react";
import { useState } from "react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const orbitStyles = `
  @keyframes orbitA { 0%{transform:rotate(0deg) translateX(30px) rotate(0deg)} 100%{transform:rotate(360deg) translateX(30px) rotate(-360deg)} }
  @keyframes orbitB { 0%{transform:rotate(120deg) translateX(30px) rotate(-120deg)} 100%{transform:rotate(480deg) translateX(30px) rotate(-480deg)} }
  @keyframes orbitC { 0%{transform:rotate(240deg) translateX(30px) rotate(-240deg)} 100%{transform:rotate(600deg) translateX(30px) rotate(-600deg)} }
  @keyframes corePulse { 0%,100%{opacity:0.4;transform:translate(-50%,-50%) scale(0.85)} 50%{opacity:1;transform:translate(-50%,-50%) scale(1.15)} }
  @keyframes ringPulse { 0%,100%{opacity:0.06} 50%{opacity:0.18} }
  @keyframes loadingFade { from{opacity:0;letter-spacing:0.6em} to{opacity:1;letter-spacing:0.35em} }
`;

const authStatusOf = (error: unknown): number | undefined =>
  (error as { status?: number } | undefined)?.status;

export default function MonthlyReviewPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { userId, month: rawMonth } = router.query;
  const version = (router.query.version as string) || latestVersion;
  const userIdStr = router.isReady ? (userId as string) : undefined;
  const month = router.isReady ? (rawMonth as string) : undefined;
  const ogpSections = parseOgpSections(router.query.ogp as string | undefined);
  const setOgpSections = (next: [OgpSectionKey, OgpSectionKey]) => {
    router.replace(
      { query: { ...router.query, ogp: next.join(",") } },
      undefined,
      { shallow: true },
    );
  };

  const isAllMode = month === "all";
  const isYearMode = !isAllMode && /^\d{4}$/.test(month ?? "");
  const granularity: "month" | "year" | "version" = isAllMode
    ? "version"
    : isYearMode
      ? "year"
      : "month";

  // 比較先バージョンは全期間モードのみ有効。未指定時はサーバー側で既定（前バージョン）を使う。ルート（期間）が変わったら選択をリセットする。
  const routeKey = `${userIdStr ?? ""}:${version}:${month ?? ""}`;
  const [compareVersionRouteKey, setCompareVersionRouteKey] =
    useState(routeKey);
  const [compareVersion, setCompareVersion] = useState<string | undefined>(
    undefined,
  );
  // 「最も伸びた曲」の「新規プレイを除く」オプション（比較元のexScoreが0の曲を除外）
  const [excludeNewPlays, setExcludeNewPlays] = useState(false);
  if (compareVersionRouteKey !== routeKey) {
    setCompareVersionRouteKey(routeKey);
    setCompareVersion(undefined);
    setExcludeNewPlays(false);
  }

  const { profile } = useProfile(userIdStr);
  const bpi = useMonthlyReviewBpi(userIdStr, version, month, compareVersion);
  const topSongs = useMonthlyReviewTopSongs(
    userIdStr,
    version,
    month,
    compareVersion,
    excludeNewPlays,
  );
  const activity = useMonthlyReviewActivity(userIdStr, version, month);
  const rivals = useMonthlyReviewRivals(userIdStr, version, month);
  const arena = useMonthlyReviewArena(userIdStr, version, month);
  const radarGrowth = useMonthlyReviewRadarGrowth(
    userIdStr,
    version,
    month,
    compareVersion,
  );

  const sections = [
    { key: "bpi", label: t("monthlyReview.loading.bpi"), ...bpi },
    {
      key: "topSongs",
      label: t("monthlyReview.loading.topSongs"),
      ...topSongs,
    },
    {
      key: "activity",
      label: t("monthlyReview.loading.activity"),
      ...activity,
    },
    { key: "rivals", label: t("monthlyReview.loading.rivals"), ...rivals },
    { key: "arena", label: t("monthlyReview.loading.arena"), ...arena },
    {
      key: "radarGrowth",
      label: t("monthlyReview.loading.radarGrowth"),
      ...radarGrowth,
    },
  ];
  const allSettled = sections.every((s) => !s.isLoading);
  const isAuthError = sections.every((s) => {
    const status = authStatusOf(s.error);
    return status === 401 || status === 403;
  });

  // 初回ロード完了後は、セクション単位の再フェッチで全体のローディングに戻らないよう、期間単位で初回ロード済みかを記憶する（レンダー中の状態調整）。
  const [loadedRouteKey, setLoadedRouteKey] = useState<string | null>(null);
  if (allSettled && loadedRouteKey !== routeKey) {
    setLoadedRouteKey(routeKey);
  }
  const showFullScreenLoading = !router.isReady || loadedRouteKey !== routeKey;

  const BackBtn = (
    <Flex position="fixed" left={4} top={4} z={50} align="center" gap={2}>
      <Flex
        as="button"
        onClick={() => router.back()}
        align="center"
        gap={1.5}
        rounded="full"
        px={3}
        py={2}
        fontSize="xs"
        fontWeight="bold"
        backdropBlur="sm"
        transition="colors"
        _hover={{ bg: "white/10" }}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.6)",
        }}
      >
        <Box as={ArrowLeft} h={3.5} w={3.5} />
        Back
      </Flex>
      {userIdStr && (
        <Flex
          asChild
          align="center"
          gap={1.5}
          rounded="full"
          px={3}
          py={2}
          fontSize="xs"
          fontWeight="bold"
          backdropBlur="sm"
          transition="colors"
          _hover={{ bg: "white/10" }}
        >
          <Link
            href={`/users/${userIdStr}`}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            <Box as={User} h={3.5} w={3.5} />
            {t("monthlyReview.viewThisUsersProfile")}
          </Link>
        </Flex>
      )}
    </Flex>
  );

  // タイトル/descriptionを対象ユーザー・期間の実態に即した内容にする
  // （「先月のまとめ」固定文言ではなく「{ユーザー名}の{期間}の振り返り」等）
  const periodHeading =
    router.isReady && month
      ? periodHeadingOf(month, version, granularity)
      : null;
  const pageTitle = periodHeading
    ? profile?.userName
      ? `${profile.userName}の${periodHeading}`
      : periodHeading
    : t("page.monthlyReviewShare.title");
  const pageDescription = periodHeading
    ? `${profile?.userName ? `${profile.userName}の` : ""}${periodHeading}${
        bpi.data
          ? `。総合BPI ${bpi.data.end.toFixed(2)}${
              bpi.data.diff !== 0
                ? `（${bpi.data.diff >= 0 ? "+" : ""}${bpi.data.diff.toFixed(2)}）`
                : ""
            }`
          : ""
      }`
    : undefined;

  const MetaTag =
    router.isReady && userIdStr && month ? (
      <Meta
        title={pageTitle}
        description={pageDescription}
        ogImage={buildOgpImageUrl({
          userId: userIdStr,
          version,
          month,
          sections: ogpSections,
          compareVersion,
        })}
      />
    ) : null;

  const handlePeriodSelect = (newVersion: string, period: string) => {
    router.push(
      `/users/${userId as string}/monthly-review/${period}?version=${newVersion}`,
    );
  };

  const CalendarBtn = router.isReady ? (
    <PeriodSelector
      currentVersion={version}
      currentPeriod={month as string}
      onSelect={handlePeriodSelect}
    />
  ) : null;

  if (showFullScreenLoading) {
    return (
      <Box position="fixed" inset={0} style={{ background: "#0a0a0f" }}>
        {MetaTag}
        <style>{orbitStyles}</style>
        {BackBtn}
        {CalendarBtn}
        <StarfieldBackground count={600} speed={3} twinkle />
        <Flex
          position="relative"
          z={10}
          h="full"
          direction="col"
          align="center"
          justify="center"
          gap={8}
        >
          <div style={{ position: "relative", width: 80, height: 80 }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.08)",
                animation: "ringPulse 2.4s ease-in-out infinite",
              }}
            />

            <div
              style={{
                position: "absolute",
                inset: 14,
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            />

            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.7)",
                animation: "corePulse 2s ease-in-out infinite",
              }}
            />

            {[
              { anim: "orbitA", dur: "1.8s", color: "#38bdf8" },
              { anim: "orbitB", dur: "2.4s", color: "#a78bfa" },
              { anim: "orbitC", dur: "3.0s", color: "#34d399" },
            ].map(({ anim, dur, color }) => (
              <div
                key={anim}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: 6,
                  height: 6,
                  marginTop: -3,
                  marginLeft: -3,
                  animation: `${anim} ${dur} linear infinite`,
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: color,
                    boxShadow: `0 0 8px ${color}`,
                    opacity: 0.9,
                  }}
                />
              </div>
            ))}
          </div>
          <p
            style={{
              color: "rgba(255,255,255,0.2)",
              fontSize: "0.625rem",
              fontWeight: 700,
              animation: "loadingFade 0.8s ease-out both",
            }}
          >
            LOADING
          </p>
          {router.isReady && (
            <LoadingChecklist
              items={sections.map((s) => ({
                key: s.key,
                label: s.label,
                status: s.isLoading ? "loading" : s.error ? "error" : "done",
              }))}
            />
          )}
        </Flex>
      </Box>
    );
  }

  if (isAuthError) {
    return (
      <Flex
        position="fixed"
        inset={0}
        direction="col"
        align="center"
        justify="center"
        gap={3}
        style={{ background: "#0a0a0f" }}
      >
        {BackBtn}
        {CalendarBtn}
        <p style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.875rem" }}>
          このデータを閲覧する権限がありません
        </p>
      </Flex>
    );
  }

  return (
    <ShareDrawerProvider>
      {MetaTag}
      {BackBtn}
      {CalendarBtn}
      <MonthlyReviewView
        data={{
          month: month as string,
          version,
          granularity,
          bpi: bpi.data,
          topSongs: topSongs.data,
          activity: activity.data,
          rivals: rivals.data,
          arena: arena.data?.arena ?? null,
          arenaVersionHistory: arena.data?.versionHistory ?? [],
          radarGrowth: radarGrowth.data?.radarGrowth ?? null,
          radarGrowthCompareVersion: radarGrowth.data?.compareVersion ?? null,
          radarGrowthUsingFallback:
            radarGrowth.data?.usingFallbackComparison ?? false,
        }}
        topSongsLoading={topSongs.isLoading}
        radarGrowthLoading={radarGrowth.isLoading}
        onCompareVersionChange={setCompareVersion}
        excludeNewPlays={excludeNewPlays}
        onExcludeNewPlaysChange={setExcludeNewPlays}
      />
      {userIdStr && month && (
        <ShareFab
          userId={userIdStr}
          month={month}
          version={version}
          granularity={granularity}
          bpi={bpi.data}
          topSongs={topSongs.data}
          radarGrowth={radarGrowth.data?.radarGrowth ?? null}
          arena={arena.data?.arena ?? null}
          compareVersion={compareVersion}
          sections={ogpSections}
          onSectionsChange={setOgpSections}
        />
      )}
    </ShareDrawerProvider>
  );
}

// getServerSideProps無しだと自動静的最適化されrouter.isReadyが初回レンダーで
// falseになり、クローラ向けHTMLにMeta（title/og:image）が載らない（[userId].tsxと同様）。
export const getServerSideProps: GetServerSideProps = async () => {
  return { props: {} };
};
