import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SectionHeading from "@/components/ui/complex/typography/section-heading";
import Text from "@/components/ui/complex/typography/text";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";

const cases: ReviewCase[] = [
  {
    label: "譜面情報のセクション見出し",
    sources: ["src/components/partials/modal/SongDetail/Song/ui.tsx"],
    current: (
      <Text
        variant="inherit"
        as="h3"
        className="text-sm font-bold text-bpim-text"
      >
        譜面の要素
      </Text>
    ),
    proposal: <SectionHeading as="h3">譜面の要素</SectionHeading>,
  },
  {
    label: "ダッシュボード・情報ページの小見出し",
    sources: [
      "src/components/partials/common/DashBoard/BpmBpiDistribution/index.tsx",
      "src/components/partials/features/Info/HourlyChart/index.tsx",
    ],
    current: (
      <Text
        variant="inherit"
        as="h3"
        className="text-sm font-bold uppercase text-bpim-muted"
      >
        BPI DISTRIBUTION
      </Text>
    ),
    proposal: (
      <SectionHeading as="h3" variant="eyebrow">
        BPI DISTRIBUTION
      </SectionHeading>
    ),
  },
  {
    label: "インポート手順カードのタイトル（div）",
    sources: ["src/components/partials/common/Import/StepCard/index.tsx"],
    current: (
      <div className="text-sm font-bold text-bpim-text">ファイルを選ぶ</div>
    ),
    proposal: <SectionHeading as="h3">ファイルを選ぶ</SectionHeading>,
  },
  {
    label: "お知らせポップオーバーのタイトル（div）",
    sources: ["src/components/partials/common/Announcements/index.tsx"],
    current: (
      <div className="border-b border-bpim-border bg-bpim-bg/50 px-4 py-3 text-sm font-bold text-bpim-text">
        お知らせ
      </div>
    ),
    proposal: (
      <SectionHeading
        as="h2"
        className="border-b border-bpim-border bg-bpim-bg/50 px-4 py-3"
      >
        お知らせ
      </SectionHeading>
    ),
  },
  {
    label: "フォーム項目のラベル",
    sources: [
      "src/components/partials/modal/AccountSettings/index.tsx",
      "src/components/partials/modal/AccountSettings/followInvite.tsx",
      "src/components/partials/modal/EmailLogin/index.tsx",
    ],
    current: (
      <Text
        variant="inherit"
        as="p"
        className="text-[11px] font-bold uppercase text-bpim-muted"
      >
        プロフィール画像{" "}
        <Text variant="inherit" as="span" className="text-bpim-danger">
          *
        </Text>
      </Text>
    ),
    proposal: (
      <Text as="p" variant="field-label">
        プロフィール画像{" "}
        <Text variant="inherit" as="span" className="text-bpim-danger">
          *
        </Text>
      </Text>
    ),
  },
];

const meta = {
  title: "Review/Typography",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => (
    <ReviewComparison
      title="文字スタイルと見出し"
      preview={
        <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
          <section className="flex flex-col gap-3 rounded-lg border border-bpim-border bg-bpim-surface p-4">
            <SectionHeading as="h2">予想スコア</SectionHeading>
            <Text variant="inherit" as="p" className="text-sm text-bpim-muted">
              通常のセクション見出し
            </Text>
          </section>
          <section className="flex flex-col gap-3 rounded-lg border border-bpim-border bg-bpim-surface p-4">
            <SectionHeading as="h3" variant="eyebrow">
              BPI DISTRIBUTION
            </SectionHeading>
            <Text variant="inherit" as="p" className="text-sm text-bpim-muted">
              控えめなセクション見出し
            </Text>
          </section>
        </div>
      }
      scope="文字の役割に合う variant を選び、タグは画面構造に合わせて指定します。見出し、フォームラベル、補足文の繰り返し使われているスタイルを共通化する候補です。"
      cases={cases}
    />
  ),
};
