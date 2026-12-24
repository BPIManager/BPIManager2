import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";

const meta = {
  title: "Data/CardFigure",
  component: CardFigure,
  args: { value: "124", unit: "曲", label: "AAA以上", sub: "415曲中 30%" },
  decorators: [
    (Story) => (
      <DashCard className="flex max-w-sm flex-col gap-4">
        <CardHeader title="DJRANK 分布" />
        <Story />
      </DashCard>
    ),
  ],
} satisfies Meta<typeof CardFigure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
export const WithAside: Story = {
  args: {
    value: "+3.22",
    unit: undefined,
    tone: "success",
    label: "この期間の伸び",
    sub: "11/25から",
    aside: [{ label: "更新", value: "48曲" }],
  },
};
export const LongValue: Story = {
  args: {
    value: "10,235",
    unit: undefined,
    label: "鍵盤",
    sub: "2026/12/24",
    aside: [
      { label: "期間", value: "#21" },
      { label: "スクラッチ", value: "540", tone: "warning" },
    ],
  },
};
