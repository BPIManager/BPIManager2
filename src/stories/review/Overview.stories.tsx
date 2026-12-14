import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SharingDiagram, {
  filterGroups,
  navigationGroups,
  otherGroups,
} from "./SharingDiagram";
import Text from "@/components/ui/complex/typography/text";

const categories = [
  {
    name: "app",
    items: "アプリナビゲーション、ロゴ",
    comparison: "review-app",
    pending: "アカウントメニュー、作品別背景",
  },
  {
    name: "page",
    items: "ページ見出し",
    comparison: "review-page",
    pending: "パンくず、プロフィールの外枠、機能別ページの本文",
  },
  {
    name: "typography",
    items: "本文、補足、ラベル、セクション見出し",
    comparison: "review-typography",
    pending: "10px のチャート見出し、機能紹介の大見出し",
  },
  {
    name: "button",
    items: "サイズ、テーマ色、主・補助・破壊的操作",
    comparison: "review-buttons",
    pending: "素の button で書かれた行操作、選択肢、メニュー、チャート操作",
  },
  {
    name: "layout",
    items: "Flex / Grid と余白スケール",
    comparison: "review-layout",
    pending: "gap-x / gap-yを分けるチャート、レスポンシブ列数",
  },
  {
    name: "card",
    items: "カード見出し、統計カード、共通カード枠、ライバルカード",
    comparison: "review-card",
    pending: "月次レビュー、チケット、タイムラインなど",
  },
  {
    name: "navigation",
    items: "ページ遷移タブ、パネル切り替えタブ、ページ送り",
    comparison: "review-navigation",
    pending: "画面固有のリンク列",
  },
  {
    name: "filter",
    items:
      "検索欄、セグメント切り替え、ダッシュボードと AAA 達成難易度表のフィルタラベル",
    comparison: "review-filter",
    pending: "並べ替え、詳細条件",
  },
  {
    name: "list",
    items: "スコア一覧、通知一覧、全体・楽曲ランキングの仮想リスト",
    comparison: "review-list",
    pending: "タワー、トップランカー、要素別ランキング、楽曲・譜面一覧",
  },
  {
    name: "row",
    items: "通常・全曲のスコア行、通知行、全体・楽曲ランキング行",
    comparison: "review-row",
    pending: "ライバル、履歴、その他のランキング行",
  },
  {
    name: "dialog",
    items: "説明ポップオーバー、削除確認",
    comparison: "review-dialog",
    pending: "認証、詳細、共有、権限、その他のダイアログ",
  },
  {
    name: "form",
    items: "テキスト入力、ファイル選択",
    comparison: "review-form",
    pending: "認証、設定、フィードバック、目標編集などのフォーム",
  },
  {
    name: "status",
    items: "EmptyState",
    comparison: "review-status-emptystate",
    pending: "",
    decision: "破線枠と見出し仕様は決定。適用例の確認待ち",
  },
  {
    name: "status",
    items: "取得エラー、読み込み、処理進捗、一覧スケルトン",
    comparison: "review-status-otherstates",
    pending: "認証要求、画面固有のスケルトン、通知",
  },
  {
    name: "value",
    items:
      "差分、勝敗、統計、エリア順位、クリアランプ、難易度、非公開、ARENA クラス",
    comparison: "review-value",
    pending: "DJ ランク、ロールなどの各種バッジ、各画面固有の値",
  },
  {
    name: "chart",
    items:
      "BPM 帯の比較、BPI 履歴、DJ RANK・スコアレート・BPI・バージョン別の分布、総合 BPI 分布推移、BPI レーダー",
    comparison: "review-chart",
    pending:
      "ARENA・タワー・ラチェットの推移、散布図、カレンダー、判定タイムライン",
  },
];

const meta = {
  title: "Review",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sharing: Story = {
  name: "共通化と分離の構成図",
  render: () => (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 text-bpim-text">
      <Text variant="inherit" as="h1" className="text-base font-bold">
        共通化と分離の構成図
      </Text>
      <SharingDiagram groups={navigationGroups} />
      <SharingDiagram groups={filterGroups} />
      <SharingDiagram groups={otherGroups} />
      <Text variant="inherit" as="p" className="text-sm text-bpim-muted">
        表示は原則として共通部品を使います。未比較の区分も共通化対象であり、対応先は今後の調査で決めます。
      </Text>
    </main>
  ),
};

export const Overview: Story = {
  name: "決定状況",
  render: () => (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 text-bpim-text">
      <Text variant="inherit" as="h1" className="text-base font-bold">
        コンポーネントの決定状況
      </Text>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-bpim-border">
            <tr>
              <th scope="col" className="p-3">
                区分
              </th>
              <th scope="col" className="p-3">
                比較できる部品
              </th>
              <th scope="col" className="p-3">
                決定状況
              </th>
              <th scope="col" className="p-3">
                追加比較が必要な部品
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.map(
              ({ name, items, comparison, pending, decision }) => (
                <tr key={comparison} className="border-b border-bpim-border">
                  <th scope="row" className="p-3 font-normal">
                    {name}
                  </th>
                  <td className="p-3">
                    <a
                      className="rounded-sm text-bpim-primary underline focus-visible:outline-2"
                      href={"./?path=/story/" + comparison + "--comparison"}
                      target="_parent"
                    >
                      {items}
                    </a>
                  </td>
                  <td className="p-3">{decision ?? "見た目確認待ち"}</td>
                  <td className="p-3 text-bpim-muted">{pending || "—"}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </main>
  ),
};
