import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { historyLabels } from "@/stories/review/dashboard-chart-labels";
import BpiDistributionHistory from "./bpi-distribution-history";
import { bpiHistory } from "@/stories/review/dashboard-chart-fixtures";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";

function Example() {
  const [period, setPeriod] = useState<StatsGroupBy>("month");
  return <BpiDistributionHistory data={bpiHistory[period]} labels={historyLabels("ja")} groupBy={period} onGroupByChange={setPeriod} />;
}

const meta = { title: "Complex/chart/BpiDistributionHistory", component: BpiDistributionHistory } satisfies Meta<typeof BpiDistributionHistory>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  args: { data: bpiHistory.month, labels: historyLabels("ja"), groupBy: "month", onGroupByChange: () => {} },
  render: () => <Example />,
};
