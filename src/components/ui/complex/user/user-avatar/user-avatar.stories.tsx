import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";

const meta = {
  title: "User/UserAvatar",
  component: UserAvatar,
  args: { name: "POCHI", size: 8 },
} satisfies Meta<typeof UserAvatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 画像が無いときは頭の 2 文字 */
export const Fallback: Story = {};
export const Locked: Story = { args: { locked: true } };
/** 大きさと枠 */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <UserAvatar name="AB" size={6} />
      <UserAvatar name="CD" size={8} />
      <UserAvatar name="EF" size={12} frame="thick" />
      <UserAvatar name="GH" size={12} frame="highlight" />
      <UserAvatar size={7} locked />
    </div>
  ),
};
