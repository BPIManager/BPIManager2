import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HeatCell from "@/components/ui/complex/data/heat-cell/heat-cell";

const meta = {
  title: "Data/HeatCell",
  component: HeatCell,
  args: { color: "var(--color-bpim-primary)" },
} satisfies Meta<typeof HeatCell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Inert: Story = {
  args: { inert: true, color: "var(--color-bpim-overlay)" },
};
