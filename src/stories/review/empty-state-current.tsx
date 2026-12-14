import type { ReactNode } from "react";
import Link from "next/link";
import {
  History,
  Import,
  SearchX,
  Sparkles,
  Target,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashCard } from "@/components/ui/dashcard";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import RivalWinLossSummaryNotFound from "@/components/partials/common/ErrorStates/RivalWinLossSummaryNotFound";
import UserRecommendationEmpty from "@/components/partials/common/UserList/Card/empty";
import { translations, type TranslationKey } from "@/lib/i18n/translations";

import type { EmptyStateProps } from "@/components/ui/complex/status/empty-state";
import { ImportScores } from "@/components/ui/complex/status/empty-state.stories";
import Text from "@/components/ui/complex/typography/text";

export interface CurrentEmptyState {
  replacement: EmptyStateProps;
  label: string;
  sources: string[];
  view: ReactNode;
}

const demoAction = () => {};
const t = (key: TranslationKey) => translations[key].ja;

export const currentEmptyStates: CurrentEmptyState[] = [
  {
    label: "ユーザー検索",
    sources: [
      "common/UserList/Card/empty.tsx:9",
      "common/UserList/index.tsx:134",
    ],
    replacement: {
      title: t("rivals.search.empty.title"),
      description: t("rivals.search.empty.hint"),
      icon: SearchX,
      actions: [{ label: t("rivals.search.empty.reset"), onClick: demoAction }],
    },
    view: <UserRecommendationEmpty onReset={() => {}} />,
  },
  {
    label: "スコア・プレーログが未登録",
    sources: [
      "common/DashBoard/NoData/index.tsx",
      "src/pages/index.tsx:147",
      "common/Logs/LogsList/index.tsx:138",
      "common/Rivals/Table/index.tsx:123",
      "common/Table/index.tsx:154",
      "features/AllSongs/index.tsx:125",
      "features/Analytics/Table/index.tsx:212",
      "features/ElementTendency/Overview/index.tsx:26",
      "features/Logs/VersionCompare/index.tsx:120",
    ],
    replacement: ImportScores.args,
    view: <NoDataAlert />,
  },
  {
    label: "ライバル勝敗サマリー",
    sources: [
      "common/ErrorStates/RivalWinLossSummaryNotFound/index.tsx:7",
      "common/DashBoard/Rivals/index.tsx:40",
      "common/Rivals/List/container.tsx:34",
    ],
    replacement: {
      title: t("dashboard.rivals.noRivals"),
      description: t("dashboard.rivals.noRivalsDesc"),
      icon: UserPlus,
      actions: [
        { label: t("dashboard.rivals.findSimilar"), href: "/rivals/search" },
      ],
    },
    view: <RivalWinLossSummaryNotFound />,
  },
  {
    label: "比較対象が未登録の分析ページ",
    sources: ["src/pages/analytics.tsx:23"],
    replacement: {
      title: t("page.analytics.noTarget"),
      description: t("page.analytics.targetDesc"),
      icon: Target,
      actions: [
        { label: t("page.analytics.selectTarget"), onClick: demoAction },
      ],
    },
    view: (
      <div className="flex flex-col items-center justify-center gap-6 py-24 px-6 text-center">
        <div className="flex flex-col gap-2">
          <Text
            variant="inherit"
            as="h2"
            className="text-lg font-bold text-bpim-text"
          >
            {t("page.analytics.noTarget")}
          </Text>
          <Text
            variant="inherit"
            as="p"
            className="text-sm text-bpim-muted max-w-xs"
          >
            {t("page.analytics.targetDesc")}
          </Text>
        </div>
        <Button
          background="primary"
          textWeight="bold"
          foreground="white"
          hoverBackground="primary-strong"
          paddingX="4xl"
        >
          {t("page.analytics.selectTarget")}
        </Button>
      </div>
    ),
  },
  {
    label: "最適化の進捗カード",
    sources: ["common/DashBoard/OptimizerProgress/ui.tsx:109"],
    replacement: {
      title: t("dashboard.optimizerProgress.emptyTitle"),
      description: t("dashboard.optimizerProgress.emptyDesc"),
      icon: Target,
      actions: [
        { label: t("dashboard.optimizerProgress.cta"), href: "/optimizer" },
      ],
    },
    view: (
      <DashCard>
        <Text
          variant="inherit"
          as="span"
          className="text-sm font-bold text-bpim-muted"
        >
          {t("dashboard.optimizerProgress.title")}
        </Text>
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bpim-primary/10 text-bpim-primary">
            <Target className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1">
            <Text
              variant="inherit"
              as="span"
              className="text-sm font-bold text-bpim-text"
            >
              {t("dashboard.optimizerProgress.emptyTitle")}
            </Text>
            <Text
              variant="inherit"
              as="span"
              className="max-w-xs text-xs leading-relaxed text-bpim-muted"
            >
              {t("dashboard.optimizerProgress.emptyDesc")}
            </Text>
          </div>
          <Link href="/optimizer">
            <Button size="sm" marginTop="xs" gap="sm">
              <Sparkles className="h-3.5 w-3.5" />
              {t("dashboard.optimizerProgress.cta")}
            </Button>
          </Link>
        </div>
      </DashCard>
    ),
  },
  {
    label: "月次レビューのライバル",
    sources: ["features/MonthlyReview/RivalsSection/ui.tsx:42"],
    replacement: {
      title: t("monthlyReview.rivals.noRivalsTitle"),
      description: t("monthlyReview.rivals.noRivalsDesc"),
      icon: UserPlus,
    },
    view: (
      <div className="flex flex-col items-center gap-3 px-5 pb-24 text-center">
        <div
          className="w-full max-w-md rounded-2xl px-8 py-8"
          style={{
            background: "rgba(8,8,14,0.55)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <Text
            variant="inherit"
            as="p"
            className="mb-2 font-bold"
            style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9rem" }}
          >
            {t("monthlyReview.rivals.noRivalsTitle")}
          </Text>
          <p
            style={{
              color: "rgba(255,255,255,0.25)",
              fontSize: "0.8rem",
              lineHeight: 1.65,
            }}
          >
            {t("monthlyReview.rivals.noRivalsDesc")}
          </p>
        </div>
      </div>
    ),
  },
  {
    label: "IIDX タワー",
    sources: ["common/DashBoard/IidxTowerCard/ui.tsx:157"],
    replacement: {
      title: t("dashboard.iidxTower.noData"),
      description: t("dashboard.iidxTower.noDataDesc"),
      icon: Import,
      actions: [
        { label: t("dashboard.iidxTower.import"), href: "/import?tab=tower" },
      ],
    },
    view: (
      <DashCard className="border-2 border-dashed border-bpim-primary/30 bg-bpim-primary/5 p-6 text-center transition-all hover:border-bpim-primary/50">
        <div className="flex flex-col items-center">
          <div className="relative mb-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-bpim-primary/10">
            <LordiconAnimation
              src="/lottie/ghost.json"
              trigger="loop"
              size={36}
            />
          </div>
          <Text
            variant="inherit"
            as="h3"
            className="text-base font-black tracking-tight text-bpim-text"
          >
            {t("dashboard.iidxTower.noData")}
          </Text>
          <Text
            variant="inherit"
            as="p"
            className="mt-2 max-w-full text-xs leading-relaxed text-bpim-muted"
          >
            {t("dashboard.iidxTower.noDataDesc")}
          </Text>
          <Link
            href="/import?tab=tower"
            className="mt-5 flex items-center gap-2 rounded-lg bg-bpim-primary/10 px-2 py-2 text-xs font-bold text-bpim-primary transition-all hover:bg-bpim-primary/20"
          >
            <Import className="h-4 w-4" />
            {t("dashboard.iidxTower.import")}
          </Link>
        </div>
      </DashCard>
    ),
  },
  {
    label: "IIDX タワーのライバル比較",
    sources: ["common/DashBoard/IidxTowerCard/comparison.tsx:98"],
    replacement: { title: t("dashboard.iidxTower.noData") },
    view: (
      <DashCard className="border-2 border-dashed border-bpim-primary/30 bg-bpim-primary/5 p-6 text-center">
        <div className="flex flex-col items-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-bpim-primary/10">
            <LordiconAnimation
              src="/lottie/ghost.json"
              trigger="loop"
              size={36}
            />
          </div>
          <Text
            variant="inherit"
            as="h3"
            className="tracking-tight text-base font-black text-bpim-text"
          >
            {t("dashboard.iidxTower.noData")}
          </Text>
        </div>
      </DashCard>
    ),
  },
  {
    label: "通知の承認リクエスト",
    sources: ["common/Notifications/index.tsx:102"],
    replacement: {
      title: t("notifications.requests.empty"),
      actions: [
        { label: t("viewPermissions.inviteLink"), onClick: demoAction },
      ],
    },
    view: (
      <div className="flex flex-col items-center gap-3 p-6">
        <Text
          variant="inherit"
          as="p"
          className="text-center text-sm text-bpim-muted"
        >
          {t("notifications.requests.empty")}
        </Text>
        <Button
          variant="outline"
          size="sm"
          textSize="xs"
          height="8"
          paddingX="lg"
        >
          {t("viewPermissions.inviteLink")}
        </Button>
      </div>
    ),
  },
  {
    label: "楽曲ランキングの検索結果",
    sources: ["features/Ranking/SongRankingList/index.tsx:326"],
    replacement: { title: t("songRankingList.noMatch"), icon: SearchX },
    view: (
      <div
        className="flex items-center justify-center text-sm text-bpim-muted"
        style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
      >
        {t("songRankingList.noMatch")}
      </div>
    ),
  },
  {
    label: "楽曲ランキングのデータなし",
    sources: ["features/Ranking/SongRankingList/index.tsx:326"],
    replacement: { title: t("songRankingList.noData") },
    view: (
      <div
        className="flex items-center justify-center text-sm text-bpim-muted"
        style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
      >
        {t("songRankingList.noData")}
      </div>
    ),
  },
  {
    label: "フォロー申請の招待案内",
    sources: ["modal/ViewPermissions/index.tsx:145"],
    replacement: {
      title: t("viewPermissions.empty.pendingInvite"),
      actions: [
        { label: t("viewPermissions.inviteLink"), onClick: demoAction },
      ],
    },
    view: (
      <div className="flex flex-col gap-3 p-4">
        <Text variant="inherit" as="p" className="text-sm text-bpim-muted">
          {t("viewPermissions.empty.pendingInvite")}
        </Text>
      </div>
    ),
  },
  {
    label: "楽曲のスコア履歴",
    sources: ["modal/SongDetail/History/ui.tsx:26"],
    replacement: { title: "履歴データが見つかりません", icon: History },
    view: (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <History className="h-10 w-10 text-bpim-subtle" aria-hidden />
        <Text
          variant="inherit"
          as="p"
          className="text-sm font-bold text-bpim-muted"
        >
          履歴データが見つかりません
        </Text>
      </div>
    ),
  },
  {
    label: "更新履歴のグラフ",
    sources: ["common/DashBoard/Dialogs/RatchetHistory/chart.tsx:45"],
    replacement: { title: t("common.noData"), icon: History },
    view: (
      <div className="h-40">
        <div className="flex h-full items-center justify-center text-xs text-bpim-muted">
          {t("common.noData")}
        </div>
      </div>
    ),
  },
  {
    label: "勝敗の集計グラフ",
    sources: ["common/WinLossStats/index.tsx:144"],
    replacement: { title: t("winLoss.noData") },
    view: (
      <div className="flex h-36 items-center justify-center">
        <Text
          variant="inherit"
          as="span"
          className="text-[10px] text-bpim-muted"
        >
          {t("winLoss.noData")}
        </Text>
      </div>
    ),
  },
  {
    label: "ログの対象曲ランキング",
    sources: ["common/Logs/LogRanking/ui.tsx:138"],
    replacement: { title: t("logs.rank.empty") },
    view: (
      <div className="flex flex-col overflow-hidden rounded-xl border border-bpim-border bg-bpim-bg">
        <div className="flex items-center justify-center p-8 bg-bpim-surface-2/60">
          <Text variant="inherit" as="span" className="text-xs text-bpim-muted">
            {t("logs.rank.empty")}
          </Text>
        </div>
      </div>
    ),
  },
  {
    label: "保存した比較の対象曲",
    sources: ["common/DashBoard/RecommendedCard/SavedComparison/ui.tsx:123"],
    replacement: { title: t("dashboard.ranking.noSongs") },
    view: (
      <div className="flex items-center justify-center gap-2 p-6 text-sm text-bpim-muted">
        {t("dashboard.ranking.noSongs")}
      </div>
    ),
  },
  {
    label: "無限スクロールの一覧",
    sources: ["common/ListControls/InfiniteScroll/ui.tsx:78"],
    replacement: { title: t("common.noData") },
    view: (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <Text variant="inherit" as="p" className="text-sm text-bpim-muted">
          {t("common.noData")}
        </Text>
      </div>
    ),
  },
];
