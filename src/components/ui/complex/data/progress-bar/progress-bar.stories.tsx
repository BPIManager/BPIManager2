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
/** 行の下に添える細線 */
export const Thin: Story = { args: { size: "xs" } };
/** 負け */
export const Danger: Story = { args: { tone: "danger" } };
/** 進み具合が分からないとき */
export const Unknown: Story = { args: { ratio: null } };
