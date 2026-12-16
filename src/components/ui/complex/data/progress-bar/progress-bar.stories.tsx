import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ProgressBar from "@/components/ui/complex/data/progress-bar/progress-bar";

const meta = {
  title: "Data/ProgressBar",
  component: ProgressBar,
  args: { ratio: 0.4 },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Done: Story = { args: { ratio: 1 } };
export const Achieved: Story = {
  args: { ratio: 1, size: "md", tone: "success" },
};
