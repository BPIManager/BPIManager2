import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Trophy, {
  TrophyTitle,
} from "@/components/ui/complex/user/trophy/trophy";

const meta = {
  title: "User/Trophy",
  component: Trophy,
  args: { label: "総合BPI", tier: 50, caption: "52.31 / 33" },
} satisfies Meta<typeof Trophy>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = {
  args: { hint: "達成 2026-03-04 21:15" },
};
export const Locked: Story = { args: { tier: null, caption: undefined } };

/** 段ごとの金属の色（10〜30 銅、40〜50 銀、60〜70 金、80〜90 白金、100 虹） */
export const AllTiers: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((tier, i) => (
        <Trophy key={tier} label="NOTES" tier={tier} index={i} />
      ))}
      <Trophy label="SOFLAN" tier={null} index={10} />
    </div>
  ),
};

export const Title: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <TrophyTitle label="総合BPI" tier={30} />
      <TrophyTitle label="NOTES" tier={50} />
      <TrophyTitle label="CHORD" tier={70} />
      <TrophyTitle label="PEAK" tier={90} />
      <TrophyTitle label="SCRATCH" tier={100} />
    </div>
  ),
};
