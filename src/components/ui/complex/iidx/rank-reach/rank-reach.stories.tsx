import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import RankReach from "@/components/ui/complex/iidx/rank-reach/rank-reach";

const meta = {
  title: "IIDX/RankReach",
  component: RankReach,
  args: { exScore: 3086, maxScore: 3576 },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RankReach>;

export default meta;
type Story = StoryObj<typeof meta>;

/** AA。右はAAAまでの不足分 */
export const BelowAaa: Story = {};
/** AAA以上は、理論値までの不足分 */
export const Aaa: Story = { args: { exScore: 3300 } };
/** 理論値 */
export const Max: Story = { args: { exScore: 3576 } };
