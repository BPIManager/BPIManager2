import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PageHeader } from "@/components/partials/common/PageChrome/Header";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Default } from "@/components/ui/complex/page/page-heading.stories";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";

const cases: ReviewCase[] = [
  {
    label: "楽曲一覧の見出し",
    sources: ["common/PageChrome/Header/index.tsx","src/pages/songs/index.tsx"],
    current: (
      <PageHeader {...Default.args} />
    ),
    proposal: (
      <PageHeading {...Default.args} />
    ),
  },
  {
    label: "ランキングの見出し",
    sources: ["src/pages/ranking/global.tsx","common/PageChrome/Header/index.tsx"],
    current: (
      <PageHeader title="ランキング" />
    ),
    proposal: (
      <PageHeading title="ランキング" />
    ),
  },
];

const meta = {
  title: "Review/Page",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => <ReviewComparison title="ページ見出し" preview={cases[0].proposal} cases={cases} />,
};
