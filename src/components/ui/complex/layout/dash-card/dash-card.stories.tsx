import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import StatTile from "@/components/ui/complex/data/stat-tile/stat-tile";

const meta = {
  title: "Layout/DashCard",
  component: DashCard,
  args: { children: null },
  parameters: { layout: "padded" },
} satisfies Meta<typeof DashCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <DashCard className="flex max-w-xl flex-col gap-4">
      <CardHeader
        title="総合BPIの推移"
        help="バッチごとの総合BPIを表示します。"
      />
      <p className="text-xs text-bpim-muted">
        カードの本文。内側のまとまりは tint で分けます。
      </p>
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="総合BPI" value="42.15" tone="primary" />
        <StatTile label="更新した譜面" value="128" unit="曲" />
      </div>
    </DashCard>
  ),
};

export const Compact: Story = {
  render: () => (
    <DashCard as="section" className="flex max-w-xl flex-col gap-2 p-4">
      <CardHeader
        title="狭い余白"
        description="一覧の中など、余白を p-4 に詰めるとき"
      />
    </DashCard>
  ),
};
