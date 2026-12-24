import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChartLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Text from "@/components/ui/complex/layout/box/text";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";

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
/** 見出しの下の本文は PageContainer に入れ、左右の余白と最大幅を見出しと揃える */
export const WithContainer: Story = {
  args: { icon: ChartLine },
  render: (args) => (
    <>
      <PageHeader {...args} />
      <PageContainer>
        <DashCard>
          <Text textStyle="body">ページの本文</Text>
        </DashCard>
      </PageContainer>
    </>
  ),
};
