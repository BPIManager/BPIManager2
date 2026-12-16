import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Coffee } from "lucide-react";
import UserCardFrame from "@/components/ui/complex/user/user-card-frame/user-card-frame";

const meta = {
  title: "User/UserCardFrame",
  component: UserCardFrame,
  args: {
    onClick: () => {},
    stripeColor: "#3b82f6",
    children: (
      <div className="flex w-full justify-between text-xs">
        <span className="font-bold">player</span>
        <span className="font-mono">42.10</span>
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UserCardFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithRole: Story = {
  args: {
    role: "coffee",
    roleIcon: { icon: Coffee, color: "text-amber-400" },
  },
};
