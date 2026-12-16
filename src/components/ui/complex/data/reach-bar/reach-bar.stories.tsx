import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ReachBar from "@/components/ui/complex/data/reach-bar/reach-bar";

const meta = {
  title: "Data/ReachBar",
  component: ReachBar,
  args: { percent: 60, color: "var(--color-bpim-primary)" },
  decorators: [
    (Story) => (
      <div className="flex w-64 flex-col gap-0.5">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReachBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Faint: Story = { args: { faint: true, percent: 45 } };
