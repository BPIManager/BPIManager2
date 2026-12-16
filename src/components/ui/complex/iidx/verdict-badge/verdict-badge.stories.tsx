import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Swords, User } from "lucide-react";
import VerdictBadge from "@/components/ui/complex/iidx/verdict-badge/verdict-badge";

const meta = {
  title: "Value/VerdictBadge",
  component: VerdictBadge,
  args: { verdict: "strong" },
} satisfies Meta<typeof VerdictBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Strong: Story = {};
export const Weak: Story = { args: { verdict: "weak" } };
/** 比較で、誰の判定かをアイコンで示す */
export const WithOwner: Story = {
  render: () => (
    <div className="flex gap-1">
      <VerdictBadge verdict="strong" icon={User} owner="自分" />
      <VerdictBadge verdict="weak" icon={Swords} owner="相手" />
    </div>
  ),
};
