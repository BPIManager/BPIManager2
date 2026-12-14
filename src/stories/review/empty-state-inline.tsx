import { SearchX } from "lucide-react";
import type { CurrentEmptyState } from "./empty-state-current";
import { DashCard } from "@/components/ui/dashcard";
import { translations, type TranslationKey } from "@/lib/i18n/translations";
import Text from "@/components/ui/complex/typography/text";

const t = (key: TranslationKey) => translations[key].ja;

// データ取得を伴う画面の空分岐を、元のクラスと文言で表示する。
export const inlineEmptyStates: CurrentEmptyState[] = [
  {
    label: "お知らせ",
    sources: ["common/Announcements/index.tsx:69"],
    replacement: { title: t("announcements.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="p-6 text-center text-sm text-bpim-muted"
      >
        {t("announcements.empty")}
      </Text>
    ),
  },
  {
    label: "アリーナ平均の分析",
    sources: ["common/Charts/ArenaAverage/analysis.tsx:55"],
    replacement: { title: t("arenaAnalysis.noData") },
    view: (
      <div className="flex items-center justify-center py-20 text-sm text-bpim-muted">
        {t("arenaAnalysis.noData")}
      </div>
    ),
  },
  {
    label: "BPI 更新の寄与譜面",
    sources: ["common/DashBoard/Dialogs/RatchetHistory/list.tsx:113"],
    replacement: {
      title: t("dashboard.currentBpi.ratchetHistory.contributionEmpty"),
    },
    view: (
      <Text variant="inherit" as="p" className="text-xs text-bpim-muted">
        {t("dashboard.currentBpi.ratchetHistory.contributionEmpty")}
      </Text>
    ),
  },
  {
    label: "公式アリーナ戦績",
    sources: ["common/DashBoard/OfficialArenaHistoryCard/ui.tsx:227"],
    replacement: { title: t("dashboard.arenaHistory.noData") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-8 text-center text-xs text-bpim-muted"
      >
        {t("dashboard.arenaHistory.noData")}
      </Text>
    ),
  },
  {
    label: "レーダー成長の対象曲",
    sources: ["common/Logs/LogRadarGrowth/SongsDialog/ui.tsx:102"],
    replacement: { title: t("logs.detail.radarGrowth.songs.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="p-6 text-center text-sm text-bpim-muted"
      >
        {t("logs.detail.radarGrowth.songs.empty")}
      </Text>
    ),
  },
  {
    label: "プレー傾向",
    sources: ["common/Logs/Performance/ui.tsx:121"],
    replacement: { title: t("logs.perf.empty") },
    view: (
      <DashCard className="p-6 text-center text-sm text-bpim-muted">
        {t("logs.perf.empty")}
      </DashCard>
    ),
  },
  {
    label: "ライバルリストの選択",
    sources: ["common/Rivals/List/EditRows/ListMultiSelect.tsx:77"],
    replacement: { title: t("rivals.list.empty") },
    view: (
      <div className="px-2 py-1.5 text-xs text-bpim-muted">
        {t("rivals.list.empty")}
      </div>
    ),
  },
  {
    label: "ライバルリストに追加できるユーザー",
    sources: ["common/Rivals/List/EditRows/index.tsx:73"],
    replacement: { title: t("rivals.list.editRowsEmpty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-10 text-center text-sm font-bold text-bpim-muted"
      >
        {t("rivals.list.editRowsEmpty")}
      </Text>
    ),
  },
  {
    label: "ライバルリスト管理",
    sources: ["common/Rivals/List/ListManageDrawer/index.tsx:100"],
    replacement: { title: t("rivals.list.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-6 text-center text-sm text-bpim-muted"
      >
        {t("rivals.list.empty")}
      </Text>
    ),
  },
  {
    label: "目標曲検索",
    sources: [
      "features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/search.tsx:172",
    ],
    replacement: { title: t("optimizer.customGoal.noResults"), icon: SearchX },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-8 text-center text-xs text-bpim-subtle"
      >
        {t("optimizer.customGoal.noResults")}
      </Text>
    ),
  },
  {
    label: "目標曲の登録",
    sources: ["features/Analytics/BpiOptimizer/ui/CustomGoal/ui.tsx:125"],
    replacement: { title: t("optimizer.customGoal.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="rounded-xl border border-dashed border-bpim-border py-8 text-center text-xs text-bpim-subtle"
      >
        {t("optimizer.customGoal.empty")}
      </Text>
    ),
  },
  {
    label: "保存した比較",
    sources: ["features/Analytics/SavedComparisons/ui.tsx:179"],
    replacement: { title: t("analytics.saved.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-6 text-center text-sm text-bpim-muted"
      >
        {t("analytics.saved.empty")}
      </Text>
    ),
  },
  {
    label: "新 BPI の分布",
    sources: ["features/NewBpiComparison/ListSummary.tsx:191"],
    replacement: { title: t("newBpi.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="text-center text-sm text-muted-foreground"
      >
        {t("newBpi.empty")}
      </Text>
    ),
  },
  {
    label: "新 BPI のプレーヤー一覧",
    sources: ["features/NewBpiComparison/PlayersTab.tsx:137"],
    replacement: { title: t("newBpi.empty") },
    view: (
      <div className="p-6 text-center text-sm text-muted-foreground">
        {t("newBpi.empty")}
      </div>
    ),
  },
  {
    label: "新 BPI の曲線",
    sources: ["features/NewBpiComparison/Tabs/ChartTab.tsx:48"],
    replacement: { title: t("newBpi.empty") },
    view: (
      <DashCard className="text-center text-sm text-muted-foreground">
        {t("newBpi.empty")}
      </DashCard>
    ),
  },
  {
    label: "新 BPI の曲検索",
    sources: ["features/NewBpiComparison/Tabs/ChartTab.tsx:86"],
    replacement: { title: t("newBpi.empty") },
    view: (
      <div className="px-2 py-4 text-center text-xs text-muted-foreground">
        {t("newBpi.empty")}
      </div>
    ),
  },
  {
    label: "新 BPI の曲一覧",
    sources: ["features/NewBpiComparison/Tabs/ListTab.tsx:193"],
    replacement: { title: t("newBpi.empty") },
    view: (
      <div className="p-6 text-center text-sm text-muted-foreground">
        {t("newBpi.empty")}
      </div>
    ),
  },
  {
    label: "ランキング",
    sources: ["features/Ranking/TopRankersRanking/index.tsx:179"],
    replacement: { title: t("ranking.topRankers.noData") },
    view: (
      <div className="flex items-center justify-center rounded-xl border border-bpim-border py-12 text-sm text-bpim-muted">
        {t("ranking.topRankers.noData")}
      </div>
    ),
  },
  {
    label: "トップランカーの対象曲",
    sources: ["features/TopRankers/List.tsx:75"],
    replacement: { title: t("topRankers.list.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="p-6 text-center text-sm text-bpim-muted"
      >
        {t("topRankers.list.empty")}
      </Text>
    ),
  },
  {
    label: "トップランカー集計",
    sources: ["features/TopRankers/SummaryTable.tsx:140"],
    replacement: { title: t("topRankers.summary.empty") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-6 text-center text-sm text-bpim-muted"
      >
        {t("topRankers.summary.empty")}
      </Text>
    ),
  },
  {
    label: "連携先のプロフィール画像候補",
    sources: ["modal/ProviderAvatarPicker/index.tsx:106"],
    replacement: { title: t("settings.profile.avatar.picker.empty") },
    view: (
      <div className="px-6 py-8 text-center text-sm text-bpim-muted">
        {t("settings.profile.avatar.picker.empty")}
      </div>
    ),
  },
  {
    label: "承認待ち一覧",
    sources: ["modal/ViewPermissions/index.tsx:153"],
    replacement: { title: t("viewPermissions.empty.pending") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="p-6 text-center text-sm text-bpim-muted"
      >
        {t("viewPermissions.empty.pending")}
      </Text>
    ),
  },
  {
    label: "承認済み一覧",
    sources: ["modal/ViewPermissions/index.tsx:187"],
    replacement: { title: t("viewPermissions.empty.approved") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="p-6 text-center text-sm text-bpim-muted"
      >
        {t("viewPermissions.empty.approved")}
      </Text>
    ),
  },
  {
    label: "楽曲検索",
    sources: ["features/Songs/SongList/ui.tsx:201"],
    replacement: {
      title: "条件に一致する楽曲が見つかりませんでした",
      icon: SearchX,
    },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-12 text-center text-sm text-bpim-muted"
      >
        条件に一致する楽曲が見つかりませんでした
      </Text>
    ),
  },
  {
    label: "攻略メモ",
    sources: ["features/Songs/SongDetail/Notes/index.tsx:100"],
    replacement: { title: "まだ攻略メモがありません" },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-8 text-center text-sm text-bpim-muted"
      >
        まだ攻略メモがありません
      </Text>
    ),
  },
  {
    label: "楽曲別ランキング",
    sources: ["features/Songs/SongDetail/Ranking/index.tsx:87"],
    replacement: { title: "まだランキングデータがありません" },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-8 text-center text-sm text-bpim-muted"
      >
        まだランキングデータがありません
      </Text>
    ),
  },
  {
    label: "チケットの対象曲",
    sources: ["features/Tickets/TicketCard.tsx:104"],
    replacement: { title: t("tickets.noSongData") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="text-sm text-bpim-muted text-center py-6"
      >
        {t("tickets.noSongData")}
      </Text>
    ),
  },
  {
    label: "勝敗の譜面一覧",
    sources: ["common/Rivals/Analysis/DiffRankingList.tsx:21"],
    replacement: { title: t("rivals.analysis.noSongs") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="text-center text-xs text-bpim-muted"
      >
        {t("rivals.analysis.noSongs")}
      </Text>
    ),
  },
  {
    label: "似ている譜面",
    sources: ["common/Songs/SimilarSongs/index.tsx:22"],
    replacement: { title: "似ている曲が見つかりませんでした", icon: SearchX },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-8 text-center text-sm text-bpim-muted"
      >
        似ている曲が見つかりませんでした
      </Text>
    ),
  },
  {
    label: "楽曲から探す練習曲",
    sources: ["common/Songs/SongPractice/index.tsx:29"],
    replacement: { title: "練習曲が見つかりませんでした", icon: SearchX },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-8 text-center text-sm text-bpim-muted"
      >
        練習曲が見つかりませんでした
      </Text>
    ),
  },
  {
    label: "練習曲一覧",
    sources: ["features/Songs/PracticeSongs/index.tsx:21"],
    replacement: {
      title: "条件に一致する練習曲が見つかりませんでした",
      icon: SearchX,
    },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-12 text-center text-sm text-bpim-muted"
      >
        条件に一致する練習曲が見つかりませんでした
      </Text>
    ),
  },
  {
    label: "譜面傾向から探す練習曲",
    sources: ["features/ElementTendency/PracticeDialog/ui.tsx:4"],
    replacement: { title: "練習曲が見つかりませんでした", icon: SearchX },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-12 text-center text-sm text-bpim-muted"
      >
        練習曲が見つかりませんでした
      </Text>
    ),
  },
  {
    label: "楽曲の運指パターン",
    sources: ["features/Songs/SongDetail/Pattern/index.tsx:185"],
    replacement: { title: "データがありません" },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="py-12 text-center text-sm text-bpim-muted"
      >
        データがありません
      </Text>
    ),
  },
  {
    label: "動画解析の楽曲検索",
    sources: ["features/VideoAnalysis/ChartPicker/ui.tsx:78"],
    replacement: { title: t("videoAnalysis.picker.noResult"), icon: SearchX },
    view: (
      <Text variant="inherit" as="p" className="text-xs text-bpim-muted">
        {t("videoAnalysis.picker.noResult")}
      </Text>
    ),
  },
  {
    label: "保存した最適化メモの検索",
    sources: ["features/Analytics/BpiOptimizer/ui/SavedMemoList.tsx:101"],
    replacement: { title: t("optimizer.memo.noMatch"), icon: SearchX },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="text-xs text-center py-8 text-bpim-subtle border border-dashed border-bpim-border rounded-lg"
      >
        {t("optimizer.memo.noMatch")}
      </Text>
    ),
  },
  {
    label: "比較対象のライバル",
    sources: ["features/Analytics/TargetSelector/ui.tsx:139"],
    replacement: { title: t("analytics.noRivalsFound"), icon: SearchX },
    view: (
      <div className="flex h-24 items-center justify-center text-sm text-bpim-muted">
        {t("analytics.noRivalsFound")}
      </div>
    ),
  },
  {
    label: "新 BPI のユーザー検索",
    sources: ["features/NewBpiComparison/ui.tsx:34"],
    replacement: { title: t("newBpi.userSearch.notFound"), icon: SearchX },
    view: (
      <DashCard className="text-center text-sm text-muted-foreground">
        {t("newBpi.userSearch.notFound")}
      </DashCard>
    ),
  },
  {
    label: "IIDX タワーランキング",
    sources: ["features/Ranking/TowerRanking/index.tsx:348"],
    replacement: { title: t("towerRanking.noData") },
    view: (
      <div className="flex items-center justify-center rounded-xl border border-bpim-border py-12 text-sm text-bpim-muted">
        {t("towerRanking.noData")}
      </div>
    ),
  },
  {
    label: "記憶したアカウント",
    sources: ["common/UserMenu/AccountSwitcher.tsx:73"],
    replacement: { title: t("nav.noRememberedAccounts") },
    view: (
      <Text
        variant="inherit"
        as="p"
        className="px-3 py-2 text-[11px] text-bpim-muted"
      >
        {t("nav.noRememberedAccounts")}
      </Text>
    ),
  },
  {
    label: "BPI 推移の散布図",
    sources: ["common/Charts/BpiScatterChart/index.tsx:203"],
    replacement: { title: t("scatter.noData") },
    view: (
      <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-bpim-border text-xs text-bpim-muted">
        {t("scatter.noData")}
      </div>
    ),
  },
];
