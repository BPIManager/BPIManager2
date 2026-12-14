import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import StatValue from "./stat-value";

const meta = {
  title: "Complex/value/StatValue",
  component: StatValue,
} satisfies Meta<typeof StatValue>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "総合 BPI", value: "52.38", change: { value: 1.24, unit: "bpi" } },
} satisfies Story;
