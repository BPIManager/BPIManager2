import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import StatTile from "@/components/ui/complex/data/stat-tile/stat-tile";

const meta = {
  title: "Data/StatTile",
  component: StatTile,
  args: { label: "総合BPI", value: "42.15" },
} satisfies Meta<typeof StatTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithUnitAndSub: Story = {
  args: { label: "更新した譜面", value: "128", unit: "曲", sub: "前月比 +12" },
};
export const Tones: Story = {
  render: () => (
    <DashCard className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
      <StatTile label="総合BPI" value="42.15" tone="primary" />
      <StatTile label="勝ち" value="31" tone="success" />
      <StatTile label="負け" value="12" tone="danger" />
      <StatTile label="引き分け" value="3" tone="warning" />
    </DashCard>
  ),
};
