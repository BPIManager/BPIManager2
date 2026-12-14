import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import MetricCard from "./metric-card";

const meta = {
  title: "Complex/card/MetricCard",
  component: MetricCard,
} satisfies Meta<typeof MetricCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { heading: { title: "プレーデータ" }, metrics: [{ label: "総合 BPI", value: "52.38", change: { value: 1.24, unit: "bpi" } }, { label: "プレー回数", value: "834", unit: "回" }] },
} satisfies Story;
