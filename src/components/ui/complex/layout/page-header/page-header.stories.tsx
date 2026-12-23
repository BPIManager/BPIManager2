import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChartLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/complex/layout/page-header/page-header";

const meta = {
  title: "Layout/PageHeader",
  component: PageHeader,
  parameters: { layout: "fullscreen" },
  args: {
    title: "更新ログ",
    description: "スコアを取り込んだ日ごとの変化を見ます。",
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = { args: { description: undefined } };
export const WithIcon: Story = { args: { icon: ChartLine } };
export const WithRightElement: Story = {
  args: { icon: ChartLine, rightElement: <Button size="sm">取り込む</Button> },
};
