import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import RankBreakdown from "@/components/ui/complex/iidx/rank-breakdown/rank-breakdown";

const meta = {
  title: "IIDX/RankBreakdown",
  component: RankBreakdown,
  args: {
    items: [
      { label: "MAX-", count: 12, achieved: true },
      { label: "AAA", count: 86, achieved: true },
      { label: "AA", count: 210, achieved: false },
      { label: "A", count: 64, achieved: false },
      { label: "B以下", count: 18, achieved: false },
      { label: "未プレイ", count: 40, achieved: false },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RankBreakdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 目標が MAX- のときは、AAA も未達成の側に入る */
export const HigherGoal: Story = {
  args: {
    items: [
      { label: "MAX-", count: 12, achieved: true },
      { label: "AAA", count: 86, achieved: false },
      { label: "AA", count: 210, achieved: false },
    ],
  },
};
