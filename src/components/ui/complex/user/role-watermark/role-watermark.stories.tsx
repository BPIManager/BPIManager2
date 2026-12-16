import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Coffee } from "lucide-react";
import RoleWatermark from "@/components/ui/complex/user/role-watermark/role-watermark";

const meta = {
  title: "User/RoleWatermark",
  component: RoleWatermark,
  args: { icon: Coffee, color: "text-amber-400" },
  decorators: [
    (Story) => (
      <div className="relative h-32 w-64 overflow-hidden rounded-xl border border-bpim-border">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RoleWatermark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Medium: Story = {};
export const Large: Story = { args: { size: "lg" } };
