import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import PrivateAccountBadge from "@/components/ui/complex/user/private-account-badge/private-account-badge";

const meta = {
  title: "Value/PrivateAccountBadge",
  component: PrivateAccountBadge,
  decorators: [
    (Story) => (
      <div className="flex items-center gap-1.5 text-sm font-bold text-bpim-text">
        user_name
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PrivateAccountBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Small: Story = {};
export const ExtraSmall: Story = { args: { size: "xs" } };
