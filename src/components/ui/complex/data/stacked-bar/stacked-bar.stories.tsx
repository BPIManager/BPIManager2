import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import StackedBar from "@/components/ui/complex/data/stacked-bar/stacked-bar";

const meta = {
  title: "Data/StackedBar",
  component: StackedBar,
  args: {
    segments: [
      { count: 120, tone: "primary" },
      { count: 30, tone: "neutral" },
      { count: 80, tone: "overlay" },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StackedBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NarrowEdges: Story = {
  args: {
    segments: [
      { count: 5, tone: "primary" },
      { count: 200, tone: "neutral" },
      { count: 4, tone: "overlay" },
    ],
  },
};
