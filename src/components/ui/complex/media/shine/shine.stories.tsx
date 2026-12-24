import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Shine from "@/components/ui/complex/media/shine/shine";

const meta = {
  title: "Media/Shine",
  component: Shine,
  args: {
    active: true,
    children: (
      <p className="rounded-xl border border-bpim-border bg-bpim-surface p-6 text-xl font-bold">
        38.42
      </p>
    ),
  },
} satisfies Meta<typeof Shine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Inactive: Story = { args: { active: false } };
