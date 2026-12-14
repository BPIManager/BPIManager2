import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MockBpmBars } from "@/components/partials/common/Auth/LoginPageBody/ShowcaseSection/mocks/MockBpmBars";
import { BPM_MOCK_DATA } from "@/components/partials/common/Auth/LoginPageBody/ShowcaseSection/mocks";
import ComparisonBars from "@/components/ui/complex/chart/comparison-bars";
import { translations } from "@/lib/i18n/translations";
import { MockBpiHistoryChart } from "@/components/partials/common/Auth/LoginPageBody/ShowcaseSection/mocks/MockBpiHistoryChart";
import { BPI_HISTORY_MOCK } from "@/components/partials/common/Auth/LoginPageBody/ShowcaseSection/mocks";
import BpiHistoryChart from "@/components/ui/complex/chart/bpi-history-chart";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import { dashboardChartCases } from "./dashboard-chart-cases";

const cases: ReviewCase[] = [
  {
    label: "総合 BPI とプレー数の推移",
    sources: ["common/Auth/LoginPageBody/ShowcaseSection/mocks/MockBpiHistoryChart.tsx"],
    current: <MockBpiHistoryChart />,
    proposal: (
      <DashboardCard>
        <BpiHistoryChart title={translations["login.showcase.growth.chartTitle"].ja} bpiLabel="BPI" countLabel="プレー数" points={BPI_HISTORY_MOCK} />
      </DashboardCard>
    ),
  },
  {
    label: "BPM 帯別の比較",
    sources: ["common/Auth/LoginPageBody/ShowcaseSection/mocks/MockBpmBars.tsx","common/DashBoard/BpmBpiDistribution/index.tsx"],
    current: (
      <MockBpmBars />
    ),
    proposal: (
      <DashboardCard>
        <ComparisonBars
          title={translations["login.showcase.weakness.bpmTitle"].ja}
          firstLabel="自分"
          secondLabel="ライバル"
          minimum={-15}
          maximum={60}
          rows={BPM_MOCK_DATA.map(({ label, myBpi, rivalBpi }) => ({ label, first: myBpi, second: rivalBpi }))}
        />
      </DashboardCard>
    ),
  },
  ...dashboardChartCases,
];

const meta = {
  title: "Review/Chart",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => <ReviewComparison title="チャート" preview={cases[0].proposal} cases={cases} />,
};
