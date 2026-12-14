import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BpiHistoryChart from "@/components/ui/complex/chart/bpi-history-chart";
import { Default as ChartExample } from "@/components/ui/complex/chart/bpi-history-chart.stories";
import DashboardCard from "./dashboard-card";

const meta = {
  title: "Complex/card/DashboardCard",
  component: DashboardCard,
} satisfies Meta<typeof DashboardCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { children: <BpiHistoryChart {...ChartExample.args} /> },
  argTypes: { children: { control: false } },
} satisfies Story;
