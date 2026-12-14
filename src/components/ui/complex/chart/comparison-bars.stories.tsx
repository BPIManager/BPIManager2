import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ComparisonBars from "./comparison-bars";

const meta = {
  title: "Complex/chart/ComparisonBars",
  component: ComparisonBars,
} satisfies Meta<typeof ComparisonBars>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { title: "BPM帯別の平均 BPI", firstLabel: "自分", secondLabel: "ライバル", minimum: -15, maximum: 60, rows: [{ label: "120〜139", first: 30, second: 38 }, { label: "140〜159", first: 42, second: 35 }, { label: "160〜179", first: 47, second: 40 }] },
} satisfies Story;
