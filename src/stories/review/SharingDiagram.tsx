import type { ReactNode } from "react";
import Text from "@/components/ui/complex/typography/text";

type DiagramGroup = {
  title: string;
  examples: string[];
  shared: string;
  options: string;
  separate: string;
};

export const navigationGroups: DiagramGroup[] = [
  {
    title: "ナビゲーション",
    examples: [
      "フォロー・フォロワー（pill）",
      "譜面情報（flat）",
      "バージョン比較（minimal）",
      "通知の種類（minimal）",
      "曲詳細（card）",
      "プロフィール内のページ移動（card）",
    ],
    shared: "NavigationTabs",
    options: "visual・アイコン・ラベル",
    separate:
      "リンク先・現在位置、または選択値・更新処理・パネル内容は画面側。リンクとタブの操作も別。",
  },
  {
    title: "ページ送りは別部品",
    examples: ["スコア一覧のページ送り", "ユーザー検索のページ送り"],
    shared: "Pagination",
    options: "総ページ数あり・なしに対応",
    separate:
      "ページ数・件数と変更処理は画面側。NavigationTabs には統合しない。",
  },
  {
    title: "絞り込みは別部品",
    examples: ["集計期間などの絞り込み"],
    shared: "SegmentedControl",
    options: "選択肢と選択値",
    separate: "絞り込み条件と変更処理は画面側。NavigationTabs には統合しない。",
  },
];

export const filterGroups: DiagramGroup[] = [
  {
    title: "検索入力",
    examples: ["ライバル検索", "スコア・楽曲検索"],
    shared: "SearchField",
    options: "ラベル・値・変更処理・待機表示",
    separate:
      "検索語の状態、デバウンス、URL同期、検索結果は各画面側。待機表示はスコア・楽曲検索で使用。",
  },
];

export const otherGroups: DiagramGroup[] = [
  {
    title: "スコア行・一覧（共通化済みの提案部品）",
    examples: ["通常スコア（EX / BPI）", "全曲スコア（EX / RATE）"],
    shared: "ScoreList → ScoreRow",
    options: "mode・比較情報・詳細表示",
    separate:
      "楽曲データ、比較値、選択時の処理は画面側。AllSongs 用の名前は共通部品への窓口。",
  },
  {
    title: "ランキング一覧（共通化済みの土台・行は追加検討）",
    examples: ["全体ランキング", "楽曲ランキング"],
    shared: "VirtualList",
    options: "項目・行の高さ・行の描画",
    separate:
      "行は GlobalRankingRow / SongRankingRow に分かれている。順位・ユーザー表示の共通化を追加検討。",
  },
  {
    title: "ライバルカード（共通化済みの提案部品）",
    examples: ["ライバル一覧", "ライバルを探す"],
    shared: "RivalCard",
    options: "比較指標・値・アクション",
    separate: "ユーザーデータ、ソート対象、操作は画面側。",
  },
  {
    title: "分布グラフ（共通化済みの提案部品）",
    examples: ["DJ RANK・スコアレート", "BPI・バージョン別"],
    shared: "DistributionChart",
    options: "データ・色・区間・比較系列",
    separate: "集計、表示名、区間選択後の処理は画面側。",
  },
  {
    title: "未比較の画面も共通化対象",
    examples: [
      "タワー・トップランカーなどの一覧と行",
      "認証・共有などのダイアログ",
      "認証・設定などのフォーム",
      "その他のグラフ・バッジ",
    ],
    shared: "既存の共通部品を再利用 / 不足分を追加",
    options: "共通の構造と操作を先に探す",
    separate:
      "対応先と必要な差分は未調査。画面固有のデータ取得・状態・業務処理は画面側。",
  },
];

function Box({
  children,
  accent = false,
}: {
  children: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 text-sm ${accent ? "border-bpim-primary bg-bpim-primary/10" : "border-bpim-border bg-bpim-surface-2"}`}
    >
      {children}
    </div>
  );
}

export default function SharingDiagram({ groups }: { groups: DiagramGroup[] }) {
  return (
    <section aria-label="共通化と分離の構成図" className="flex flex-col gap-4">
      <div>
        <Text variant="inherit" as="h2" className="text-sm font-bold">
          共通化と分離の構成図
        </Text>
        <Text variant="inherit" as="p" className="mt-1 text-xs text-bpim-muted">
          左から、利用箇所 → 共通部品 → 画面側に残す処理。移行前の提案です。
        </Text>
      </div>
      {groups.map((group) => (
        <div
          key={group.title}
          className="rounded-xl border border-bpim-border p-4"
        >
          <Text variant="inherit" as="h3" className="mb-3 text-sm font-bold">
            {group.title}
          </Text>
          <div className="grid items-center gap-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]">
            <Box>
              <Text
                variant="inherit"
                as="span"
                className="text-xs text-bpim-muted"
              >
                利用箇所
              </Text>
              <ul className="mt-2 space-y-1">
                {group.examples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
            </Box>
            <Text
              variant="inherit"
              as="span"
              aria-hidden
              className="text-center text-bpim-muted"
            >
              <Text variant="inherit" as="span" className="md:hidden">
                ↓
              </Text>
              <Text variant="inherit" as="span" className="hidden md:inline">
                →
              </Text>
            </Text>
            <Box accent>
              <Text
                variant="inherit"
                as="span"
                className="text-xs text-bpim-muted"
              >
                共通部品
              </Text>
              <Text variant="inherit" as="p" className="mt-2 font-bold">
                {group.shared}
              </Text>
              <Text variant="inherit" as="p" className="mt-1 text-xs">
                {group.options}
              </Text>
            </Box>
            <Text
              variant="inherit"
              as="span"
              aria-hidden
              className="text-center text-bpim-muted"
            >
              <Text variant="inherit" as="span" className="md:hidden">
                ↓
              </Text>
              <Text variant="inherit" as="span" className="hidden md:inline">
                →
              </Text>
            </Text>
            <Box>
              <Text
                variant="inherit"
                as="span"
                className="text-xs text-bpim-muted"
              >
                分離して残す
              </Text>
              <Text variant="inherit" as="p" className="mt-2">
                {group.separate}
              </Text>
            </Box>
          </div>
        </div>
      ))}
    </section>
  );
}
