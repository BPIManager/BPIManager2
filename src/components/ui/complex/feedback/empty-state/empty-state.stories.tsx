import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Import, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";

const meta = {
  title: "Feedback/EmptyState",
  component: EmptyState,
  args: {
    title: "スコアがまだありません",
    description: "公式サイトのデータを取り込むと、ここに一覧が表示されます。",
  },
  decorators: [
    (Story, { args }) =>
      args.size === "page" ? (
        <Story />
      ) : (
        <DashCard className="max-w-xl">
          <Story />
        </DashCard>
      ),
  ],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAction: Story = {
  args: {
    icon: Import,
    action: (
      <Button size="sm">
        <Import />
        取り込む
      </Button>
    ),
  },
};
export const Compact: Story = {
  args: {
    size: "compact",
    icon: Users,
    title: "ライバルがいません",
    description: undefined,
  },
};
/** ページにまだ何も無いとき。破線のカードごと描く */
export const Page: Story = {
  args: { size: "page", icon: Import, action: <Button>取り込む</Button> },
};
