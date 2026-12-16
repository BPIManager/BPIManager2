# 共通部品の一覧と置き換え対象

目次と要点は `.claude/rules/design-guidelines.md`。部品の見た目は Storybook（`pnpm storybook`）で確かめる。

画面を作るときは、手書きする前にここにある部品で足りるかを確かめる。部品は Tailwind の className で書き、データ取得（SWR・Firebase・API）を持たず props で受け取る。

## 部品

| 部品 | 置き場所 | 使う場面 |
| --- | --- | --- |
| `SegmentedControl` | `ui/complex/segmented-control.tsx` | 画面内の表示を切り替える択一ボタン群（日/週/シーズン、棒/円）。ページ遷移を伴うなら `AppTabs` |
| `CardHeader` | `ui/complex/card-header.tsx` | カードの見出し行（見出し・？・右側の操作） |
| `StatTile` | `ui/complex/stat-tile.tsx` | カード内のラベル＋大きい数値 |
| `EmptyState` | `ui/complex/empty-state.tsx` | 表示するデータが無いとき。取得失敗は `FetchErrorState` |
| `SearchField` | `ui/complex/search-field.tsx` | 虫眼鏡・消去ボタン付きの検索欄 |
| `HelpTooltip` / `HelpSection` | `ui/complex/help-tooltip.tsx` | 文章だけの説明を ？ アイコンから開く |
| `AppTabs` | `ui/complex/tabs.tsx` | ページ・パネルの切り替えタブ |
| `ActionConfirmDialog` | `ui/complex/action-confirm-dialog.tsx` | はい/いいえの確認 |
| `FetchErrorState` | `ui/complex/fetch-error-state.tsx` | データ取得の失敗（403/404/その他） |
| `PageHeader` | `ui/complex/page-header.tsx` | ページ見出し |
| `Pagination` | `ui/complex/pagination.tsx` | 件数の分からない一覧のページ送り |
| `DifficultyBadge` | `ui/complex/difficulty-badge.tsx` | ☆レベルと難易度 |
| `ArenaClassBadge` | `ui/complex/arena-class-badge.tsx` | ARENA クラス |
| `PrivateAccountBadge` | `ui/complex/private-account-badge.tsx` | 非公開アカウントの鍵 |

story を持つ部品はすべて `ui/complex/` に置き、story も部品の隣に置く（`partials/` には story を置かない）。IIDX のドメインを持つ表示部品（バッジ等）も、props だけで描けるものは `ui/complex/` に置く。

## 置き換え対象（3. 画面への反映で消し込む）

2026-12-16 時点で `grep` で見つけた手書き箇所。画面へ反映するときに 1 部品ずつ置き換え、ここから消す。

### SegmentedControl

- `partials/common/DashBoard/BpiBoxStats/ui.tsx`（日/週/月）
- `partials/common/DashBoard/DistributionChart/ui.tsx`（ランク/スコアレート、棒/円）
- `partials/common/Charts/PlaySideToggle/index.tsx`（1P/2P）
- `partials/common/ListControls/FilterControls/index.tsx`
- `partials/common/Songs/PlayOptionBars/index.tsx`
- `partials/common/Songs/SongChart/ElementGraph.tsx`
- `partials/common/Songs/AdvancedFilter/PlayStateSection.tsx`
- `partials/features/Info/RegistrationTrendChart/index.tsx`
- `partials/features/Songs/PracticeSongs/ui.tsx`
- `partials/features/Songs/SongDetail/Pattern/ui.tsx`
- `partials/features/VideoAnalysis/ExportPanel/FrameTuner.tsx`
- `partials/features/VideoAnalysis/ResultBrowser/FilterChips.tsx`（複数選択のため要検討）
- `partials/features/VideoAnalysis/ResultBrowser/JudgeTimeline.tsx`

### CardHeader（`uppercase`・muted の見出しを含む）

- `partials/common/DashBoard/`: `BpiBoxStats/ui.tsx`、`BpmBpiDistribution/index.tsx`、`DistributionChart/ui.tsx`、`Radar/RadarSection.tsx`、`Rivals/index.tsx`、`TotalBPIHistory/ui.tsx`
- `partials/common/Charts/`: `ArenaAverage/BpiHistogram.tsx`、`ArenaAverage/BpiRankingList.tsx`、`ArenaAverage/CategoryBpiComparison.tsx`、`BpiScatterChart/index.tsx`
- `partials/common/Logs/LogRadarGrowth/ui.tsx`
- `partials/common/Rivals/Analysis/`: `CategoryBpiComparison.tsx`、`DiffRankingList.tsx`
- `partials/common/Auth/LoginPageBody/`: `BpiExplainSection/ui.tsx`、`ShowcaseSection/mocks/` の各 Mock（7 ファイル）
- `partials/features/Info/`: `AreaDistributionTable`、`ArenaRankChart`、`ArenaRankComparison`、`HourlyChart`、`RegistrationTrendChart`、`SongPopulationTable`、`TotalBpiHistogramChart`、`TotalBpiVersionStatsTable`、`VersionScoreChart`、`WeekdayChart`
- `partials/features/NewBpiComparison/ListSummary.tsx`

### StatTile

- `partials/common/Metrics/StatCard/`（`uppercase`・トラッキング・カード内のボーダーがあり、StatTile へ置き換えて削除する）

### SearchField

- `partials/features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/search.tsx`（3 箇所）
- `partials/features/Analytics/TargetSelector/ui.tsx`
- `partials/features/Ranking/SongRankingList/index.tsx`
- `partials/features/VideoAnalysis/ChartPicker/ui.tsx`

### EmptyState

空の一覧・未登録の案内は画面ごとに文言と構成が違うため、反映の段階で 1 画面ずつ判断する。ダッシュボードの `DashBoard/NoData`（取り込み・移行・ドキュメントへの導線を持つ）はドメイン固有の案内として残す。

## まだ部品にしていないもの

#757 の部品リストのうち、次は 2. 以降で扱う: ボタンの使い分け、注意・情報の枠（`Alert`）、読み込み中（Skeleton・スピナー）、Select、テーブル、スマホ Drawer / PC Dialog の外枠、グラフの外枠、曲の行、フィルタ・並べ替え、クリアランプ・DJ RANK・BPI 値の表示。
