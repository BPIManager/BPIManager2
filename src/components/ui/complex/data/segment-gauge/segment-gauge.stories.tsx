import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SegmentGauge from "./segment-gauge";

const meta = {
  title: "Data/SegmentGauge",
  component: SegmentGauge,
  args: { value: 0.38 },
} satisfies Meta<typeof SegmentGauge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Growth: Story = { args: { from: 0.31 } };
export const Small: Story = {
  args: { size: "sm", color: "#eab308" },
};
export const Countable: Story = { args: { value: 8 / 12, segments: 12 } };
