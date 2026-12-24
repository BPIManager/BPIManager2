import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SegmentGauge from "./segment-gauge";

const meta = {
  title: "Data/SegmentGauge",
  component: SegmentGauge,
  args: { value: 0.38, segments: 50 },
} satisfies Meta<typeof SegmentGauge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Growth: Story = { args: { from: 0.31 } };
export const Small: Story = {
  args: { size: "sm", segments: 20, color: "#eab308" },
};
