import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ScoreDelta from "./score-delta";

const meta = {
  title: "Complex/value/ScoreDelta",
  component: ScoreDelta,
} satisfies Meta<typeof ScoreDelta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { value: 1.24, unit: "bpi" },
} satisfies Story;
