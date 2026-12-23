import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChartSpline } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";

const meta = {
  title: "Layout/CardHeader",
  component: CardHeader,
  args: { title: "総合BPI推移" },
  decorators: [
    (Story) => (
      <DashCard className="flex max-w-xl flex-col gap-4">
        <Story />
        <div className="h-32 rounded-xl bg-bpim-surface-2" />
      </DashCard>
    ),
  ],
} satisfies Meta<typeof CardHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = {};
export const WithHelp: Story = {
  args: { help: <p>更新ログごとの総合BPIを線でつないだもの。</p> },
};
export const WithDescription: Story = {
  args: { description: "☆12・全難易度で集計" },
};
export const WithActions: Story = {
  args: {
    help: <p>更新ログごとの総合BPIを線でつないだもの。</p>,
    actions: (
      <>
        <SegmentedControl
          size="sm"
          label="集計期間"
          value="week"
          onChange={() => {}}
          options={[
            { value: "day", label: "日" },
            { value: "week", label: "週" },
            { value: "month", label: "月" },
          ]}
        />
        <Button variant="ghost" size="icon-sm" aria-label="ラチェット履歴">
          <ChartSpline />
        </Button>
      </>
    ),
  },
};
