import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ChartMarkLegend from "@/components/ui/complex/data/chart-mark-legend/chart-mark-legend";

const meta = {
  title: "Data/ChartMarkLegend",
  component: ChartMarkLegend,
  args: { kind: "check" },
} satisfies Meta<typeof ChartMarkLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Check: Story = {};
export const Hard: Story = { args: { kind: "hard" } };
