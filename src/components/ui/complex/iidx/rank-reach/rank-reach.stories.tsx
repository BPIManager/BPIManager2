import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import RankReach from "@/components/ui/complex/iidx/rank-reach/rank-reach";

const meta = {
  title: "IIDX/RankReach",
  component: RankReach,
  args: {
    exScore: 3086,
    maxScore: 3576,
    target: { label: "BPI50", shortage: 24, ratio: 0.54 },
  },
  decorators: [
    (Story) => (
      <div className="w-100">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RankReach>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 次の BPI の刻みまで */
export const Bpi: Story = {};
/** 次の DJ LEVEL まで */
export const Rank: Story = {
  args: { target: { label: "AAA", shortage: 93, ratio: 0.77 } },
};
/** 自分で決めた目標を超えている */
export const Reached: Story = {
  args: { target: { label: "85%", shortage: -46, ratio: 1 } },
};
