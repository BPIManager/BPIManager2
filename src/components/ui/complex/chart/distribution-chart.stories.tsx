import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { distributionLabels } from "@/stories/review/dashboard-chart-labels";
import DistributionChart from "./distribution-chart";
import { RANK_COLORS } from "@/constants/theme/djRankColor";

const meta = { title: "Complex/chart/DistributionChart", component: DistributionChart } satisfies Meta<typeof DistributionChart>;
export default meta;

export const DjRank: StoryObj<typeof meta> = {
  args: { labels: distributionLabels("ja"), title: "DJ RANK 分布", myData: Object.keys(RANK_COLORS).map((label, i) => ({ label, count: i * (10 - i) })), getColor: (label) => RANK_COLORS[label] },
};
