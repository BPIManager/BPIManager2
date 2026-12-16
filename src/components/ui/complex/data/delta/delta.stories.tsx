import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TrendingUp } from "lucide-react";
import Delta, { DeltaFill } from "@/components/ui/complex/data/delta/delta";

const meta = {
  title: "Data/Delta",
  component: Delta,
  args: { value: 12 },
} satisfies Meta<typeof Delta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 増えた・減った・同じ */
export const Directions: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Delta value={1.23} digits={2} />
      <Delta value={-0.42} digits={2} />
      <Delta value={0} />
    </div>
  ),
};

/** 総合 BPI の差（主色の札）と、順位の変化（符号なし・上がると黄色） */
export const PillAndRank: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Delta value={0.85} digits={2} up="primary" variant="pill" size="md" />
      <Delta value={-1.2} digits={2} up="primary" variant="pill" size="md" />
      <Delta value={152} abs up="warning" downTone={false} size="md" />
    </div>
  ),
};

export const Fill: Story = {
  render: () => (
    <DeltaFill value={1} up="primary">
      <TrendingUp className="h-6 w-6" />
    </DeltaFill>
  ),
};
