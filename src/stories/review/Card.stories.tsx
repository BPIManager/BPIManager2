import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CardHeader from "./legacy/card-header";
import { DashCard } from "@/components/ui/dashcard";
import StatCard from "@/components/partials/common/Metrics/StatCard";
import CardHeading from "@/components/ui/complex/card/card-heading";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import MetricCard from "@/components/ui/complex/card/metric-card";
import { Default as HeaderExample } from "@/components/ui/complex/card/card-heading.stories";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import LegacyRivalSummaryCard from "@/components/partials/common/Rivals/List/ui";
import LegacyRecommendationCard from "@/components/partials/common/UserList/Card/ui";
import RivalCard from "@/components/ui/complex/card/rival-card";
import { Following, Discovery } from "@/components/ui/complex/card/rival-card.stories";
import { rival, candidate } from "./rival-card-fixtures";

const cases: ReviewCase[] = [
  {
    label: "ダッシュボードのカード枠",
    sources: ["src/components/ui/dashcard.tsx"],
    current: <DashCard>ダッシュボードカード</DashCard>,
    proposal: <DashboardCard>ダッシュボードカード</DashboardCard>,
  },
  {
    label: "説明付きカード見出し",
    sources: ["common/DashBoard/OfficialArenaHistoryCard/ui.tsx","src/stories/review/legacy/card-header.tsx"],
    current: (
      <CardHeader title={HeaderExample.args.title} help={HeaderExample.args.help.content} />
    ),
    proposal: (
      <CardHeading {...HeaderExample.args} />
    ),
  },
  {
    label: "統計値のカード",
    sources: ["common/Metrics/StatCard/index.tsx","src/components/ui/dashcard.tsx"],
    current: (
      <DashCard><StatCard label="総登録者数" value="12,340" /></DashCard>
    ),
    proposal: (
      <MetricCard heading={{ title: "サイト統計" }} metrics={[{ label: "総登録者数", value: "12,340" }]} />
    ),
  },
  {
    label: "ライバル",
    sources: ["common/Rivals/List/container.tsx", "common/Rivals/List/ui.tsx"],
    current: <LegacyRivalSummaryCard rival={rival} onClick={() => {}} />,
    proposal: <RivalCard {...Following.args} />,
  },
  {
    label: "ライバルを探す（カテゴリ別 BPI で並べ替え）",
    sources: ["common/UserList/index.tsx", "common/UserList/Card/ui.tsx"],
    current: <LegacyRecommendationCard user={candidate} viewerRadar={Object.fromEntries(Object.entries(rival.viewerRadar).map(([key, value]) => [key.toUpperCase(), value]))} viewerTotalBpi={52.52} currentSort="scratch" onClick={() => {}} />,
    proposal: <RivalCard {...Discovery.args} />,
  },
  {
    label: "ライバルを探す（総合 BPI で並べ替え）",
    sources: ["common/UserList/Card/ui.tsx"],
    current: <LegacyRecommendationCard user={candidate} viewerRadar={rival.viewerRadar} viewerTotalBpi={52.52} onClick={() => {}} />,
    proposal: <RivalCard {...Discovery.args} comparison={{ ...Discovery.args.comparison, metric: { label: "TOTAL BPI", value: candidate.totalBpi, difference: candidate.totalBpi - 52.52 } }} />,
  },
];

const meta = {
  title: "Review/Card",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => <ReviewComparison title="カード" preview={cases[0].proposal} cases={cases} />,
};
