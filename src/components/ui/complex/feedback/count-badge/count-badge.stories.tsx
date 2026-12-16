import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell } from "lucide-react";
import CountBadge from "@/components/ui/complex/feedback/count-badge/count-badge";

const meta = {
  title: "Feedback/CountBadge",
  component: CountBadge,
  args: { count: 3 },
  decorators: [
    (Story) => (
      <span className="relative inline-flex h-8 w-8 items-center justify-center">
        <Bell className="h-4 w-4" />
        <Story />
      </span>
    ),
  ],
} satisfies Meta<typeof CountBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Danger: Story = { args: { tone: "danger", count: 120 } };
