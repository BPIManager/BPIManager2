# 共通部品の一覧と置き換え対象

目次と要点は `.claude/rules/design-guidelines.md`。部品の見た目は Storybook（`pnpm storybook`）で確かめる。

画面を作るときは、手書きする前にここにある部品で足りるかを確かめる。部品は Tailwind の className で書き、データ取得（SWR・Firebase・API）を持たず props で受け取る。

## 画面側（`partials/`・`pages/`）で書いてよいもの

画面側では `className` に文字列のクラスを書かない（lint の `bpim/no-classname-style`）。`ui/complex/layout/box/` の `Box`・`Flex`・`Grid`・`Text` には並べ方と文字の役割だけを渡し、面・余白・状態の見た目は部品に持たせる（決定記録 0018、lint の `bpim/no-box-visual-props`）。

- 並べ方: `direction`・`align`・`justify`・`wrap`・`gap`・`cols`・`colSpan`・`w`・`h`・`minW`・`maxW`・`position`・`inset`・`z`・`overflow`・`truncate`・`lineClamp`・`whitespace`・`textAlign` 等。`<Flex direction="col" gap={4}>` → `flex flex-col gap-4`
- `gap` は段（0.5/1/1.5/2/3/4/6/8）の値だけ。margin は `auto` と、アイコンと文字の高さを揃える小さなずらし（`px`・`0.5`・`1` とその負の値）だけ（兄弟との間隔は親の `gap`）
- 内側の余白: 枠を持たない入れ物は `pad`・`padX`・`padY`・`padT`・`padB`・`padL`・`padR` に段の名前で渡す（`none` 0・`xs` 1・`sm` 2・`md` 3・`lg` 4・`xl` 6・`2xl` 8・`3xl` 12・`4xl` 16。画面幅ごとは `{ base, md, lg }`）。中身は `layout/box/pad.ts` で決まる。枠や背景を持つ面は `Surface`・`DashCard` の `padding` を使う
- 文字: `textStyle`（`caption`・`label`・`body`・`bodyStrong`・`lead`・`heading`・`title`・`display`・`hero`・`strong`）、`tone`（`default`・`muted`・`subtle`・`primary`・`success`・`warning`・`danger`・`info`・`inverse`・`onAccent`）、`numeric`（数値の書体）、`prose`（複数行の行間）。中身は `layout/box/typography.ts` で決まる
- 画面では使わない: `p*`・`bg`・`border*`・`rounded*`・`shadow`・`opacity`・`transition`・`_hover` 等の状態・`fontSize`・`fontWeight`・`color`。必要なら部品を作るか、既存の部品に variant を足す
- 画面幅ごとは `gap={{ base: 3, md: 4 }}`。要素は `as="section"`・`as={Icon}`、部品には `asChild` でクラスを渡す
- 値はリテラルで書く（三項演算子・`&&` は可）。`pnpm gen-box-safelist` が使われた値を `src/styles/box-safelist.css` に書き出す。新しい値を使ったら実行する（古いと unit テストが落ちる）
- 部品（`ui/`）の中では className も Box 系の全 props も使ってよい

## 置き場所

story を持つ部品はすべて `src/components/ui/complex/` に置き、story も部品の隣に置く（`partials/` には story を置かない。決定記録 0016）。IIDX のドメインを持つ表示部品（バッジ等）も、props だけで描けるものは `ui/complex/` に置く。`partials/` に story を持つ部品を見つけたら `ui/complex/` へ移す。

`ui/complex/` の中は `<ドメイン>/<部品>/<部品>.tsx` と `<部品>.stories.tsx` に置く。ドメインは `layout`（枠・カード・Box 系）・`navigation`（タブ・ページ送り・切り替え）・`form`（入力・設定行）・`feedback`（注意・空・エラー・説明）・`overlay`（シート・確認）・`data`（数値の表示）・`iidx`（ゲームの用語を表すバッジ等）・`user`（ユーザー・ライバル）・`foundations`（規格の story だけ）。

## 部品

| 部品                                     | フォルダ（`ui/complex/`）        | 使う場面                                                                                                          |
| ---------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `DashCard`                               | `layout/dash-card/`              | ページ直下の最上位カード。`rounded-* border bg-bpim-surface` を手書きしない。余白は `p-*` で上書き                |
| `CardHeader`                             | `layout/card-header/`            | カードの見出し行（見出し・？・右側の操作・補足）                                                                  |
| `SettingRow`                             | `form/setting-row/`              | 設定画面の 1 項目（アイコン・見出し・説明と、右側の操作）                                                         |
| `StatTile`                               | `data/stat-tile/`                | カード内のラベル＋大きい数値                                                                                      |
| `SegmentedControl`                       | `navigation/segmented-control/`  | 画面内の表示を切り替える択一ボタン群（日/週/月、棒/円、近傍数）。値は文字列・数値。ページ遷移を伴うなら `AppTabs` |
| `AppTabs`（`AppTabsGroup` 等）           | `navigation/tabs/`               | ページ・パネルの切り替えタブ                                                                                      |
| `SearchField`                            | `form/search-field/`             | 虫眼鏡・消去ボタン付きの検索欄                                                                                    |
| `Notice`                                 | `feedback/notice/`               | 画面内の注意・情報の枠（tone: info / primary / success / warning / danger）                                       |
| `EmptyState`                             | `feedback/empty-state/`          | 表示するデータが無いとき（カード内の一覧は `size="compact"`）                                                     |
| `FetchErrorState`                        | `feedback/fetch-error-state/`    | データ取得の失敗（403/404/その他）                                                                                |
| `RivalLegend`                            | `user/rival-legend/`             | 自分とライバルを重ねたグラフの凡例（点 / 線）                                                                     |
| `AppShell` / `AppHeader` / `PageLoading` | `layout/app-shell/`              | アプリ全体の枠（サイドバー・ヘッダー）とページ全体の読み込み中。状態は `partials/shell/DashboardLayout` が持つ    |
| `ResponsiveSheet`                        | `overlay/responsive-sheet/`      | 中身を見せる・操作する別の面。スマホは Drawer、PC は Dialog に切り替わる                                          |
| `HelpTooltip` / `HelpSection`            | `feedback/help-tooltip/`         | 文章だけの説明を ？ アイコンから開く                                                                              |
| `ActionConfirmDialog`                    | `overlay/action-confirm-dialog/` | はい/いいえの確認                                                                                                 |
| `PageHeader` / `PageContainer`           | `layout/page-header/`            | ページ見出し                                                                                                      |
| `Pagination`                             | `navigation/pagination/`         | 件数の分からない一覧のページ送り                                                                                  |
| `DifficultyBadge`                        | `iidx/difficulty-badge/`         | ☆レベルと難易度                                                                                                   |
| `ArenaClassBadge`                        | `iidx/arena-class-badge/`        | ARENA クラス                                                                                                      |
| `PrivateAccountBadge`                    | `user/private-account-badge/`    | 非公開アカウントの鍵                                                                                              |

規格（文字サイズ・角丸・面の階層）は `foundations/tokens/tokens.stories.tsx`（Foundations/Tokens）で一覧できる。置き換え前の手書き UI と部品の見た目の違いは `foundations/before-after/before-after.stories.tsx`（Migration/BeforeAfter）で並べて見られる。

## 置き換え済み（2026-12-16）

- 文字サイズ: `text-[7〜13px]` の任意値をすべて `text-2xs` / `text-xs` / `text-sm` に寄せた（例外は `typography.md`）
- `DashCard`: 手書きの最上位カード・パネル約 60 箇所
- `CardHeader`: uppercase・muted で手書きしていたカード見出し約 40 箇所（ダッシュボード、サイト統計、ARENA 平均・ライバル分析のグラフ、ログ、ログイン画面のモック、新 BPI 比較）
- `SegmentedControl`: 択一ボタン群 15 箇所（ダッシュボードの日/週/月・分布の表示切り替え、IIDX Tower・ARENA 履歴の期間、近傍数、サイト統計の期間、プレーサイド、プレー状態、動画解析のパート、オプティマイザのメモ・検索方法、タワーランキング）
- `SearchField`: 検索欄 6 箇所
- `StatTile`: `StatCard` を置き換えて削除
- `Notice`: 注意・情報の枠 9 箇所
- `EmptyState`: 一覧が空のときの段落 16 箇所
- `SettingRow`: 設定項目 9 箇所
- `ResponsiveSheet`: eBPI の説明、練習曲、レーダーの伸びた曲、動画分析の凡例 2 つ・ずれの説明・失敗の通知（7 箇所）

## まだ手書きのもの（次に部品化・置き換えするもの）

2026-12-16 時点で `grep` で見つけた箇所。部品化したらここから消す。

### ピル・小バッジ（部品化候補: `Pill`）

`rounded-* px-1.5〜2 py-0.5 text-2xs font-bold` の手書き。`DashBoard/IidxTowerCard/comparison.tsx`、`Logs/LogRanking/item.tsx`、`Metrics/AAATable/selector.tsx`、`features/MonthlyReview/ActivitySection/ui.tsx`、`features/MonthlyReview/RivalsSection/RivalCard.tsx`、`features/Songs/SongDetail/ui.tsx`、`features/Songs/SongList/ui.tsx`、`features/Tickets/SongCard.tsx`。shadcn の `Badge` との整理を含む

### ResponsiveSheet にしていないダイアログ・ドロワー

画面側で `DialogContent`・`DrawerContent` を直接組んでいるのは次だけ。新しく作るときは `ResponsiveSheet`（はい/いいえは `ActionConfirmDialog`）を使う。

- `modal/LoginDialog`: 枠を透明にしてログインカードだけを出す
- `common/Songs/SongChartDrawer`: `handleOnly` で、譜面の上に重ねる高さ 92svh のドロワー
- `features/MonthlyReview/ShareFab`: 月間レビュー独自の配色（色の例外）
- `shell/DashboardLayout` のスマホ用メニュー（横から出る `Sheet`）

### グラフの外枠（部品化候補: `ChartFrame`）

`ResponsiveContainer` 28 ファイル。軸・グリッド・ツールチップの見た目（`useChartColors` の使い方）を揃える

### テーブル・Select

- 生 `<table>`: `DashBoard/IidxTowerCard/ui.tsx`、`features/Info/{SongPopulationTable,TotalBpiVersionStatsTable}`、`features/TopRankers/SummaryTable.tsx`、`features/VideoAnalysis/{ResultBrowser/JudgeTable.tsx,TallySection}`
- 生 `<select>`: `DashBoard/OfficialArenaHistoryCard/ui.tsx`、`ListControls/Pagination/ui.tsx`、`features/VideoAnalysis/ExportPanel/ui.tsx`

### カードに見えるが DashCard にしていないもの

一覧の行・押せるカード（`LogsCard`、`UserList/Card`、`Rivals/List/ui.tsx`、`BpiOptimizer/ui/CreationModeSelect.tsx`、`TargetSelector`）、動画・画像の枠（`VideoAnalysis/Intro`）、ナビ（`Logs/LogsNav`）、モーダル内の枠（`modal/SongDetail/Rivals`）。行・押せるカードは `ListRow` のような別部品として扱う

### その他

- `uppercase`・`tracking-*` の装飾: 約 100 ファイルに残る（見出し以外のラベル・バッジ）
- 小ラベル `text-2xs font-bold text-bpim-muted`: 33 ファイル
- 読み込み中: `Skeleton` 50 ファイル、スピナー 27 ファイル
- 曲の行: `PracticeSongRow` / `SimilarSongRow` / `SongRankingListRow` 等
- フィルタ・並べ替え（`ListControls`、`AdvancedFilter`）、クリアランプ・DJ RANK・BPI 値の表示
- `features/Analytics/BpiOptimizer/ui/DifficultyBadge` は `ui/complex/iidx/difficulty-badge/difficulty-badge.tsx` と役割が重なる
