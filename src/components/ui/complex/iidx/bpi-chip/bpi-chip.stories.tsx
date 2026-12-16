import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BpiChip from "@/components/ui/complex/iidx/bpi-chip/bpi-chip";

const meta = {
  title: "Value/BpiChip",
  component: BpiChip,
  args: { bpi: 42.18 },
} satisfies Meta<typeof BpiChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** BPI の高さごとの色 */
export const Scale: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      {[-15, 0, 10, 25, 40, 55, 70, 85, 100].map((b) => (
        <BpiChip key={b} bpi={b} digits={1} />
      ))}
    </div>
  ),
};

/** 枠だけ（ランキング）・小さい札・未プレイ */
export const Variants: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <BpiChip bpi={63.2} variant="outline" />
      <BpiChip bpi={12.3} size="xs" digits={1} />
      <BpiChip bpi={-15} size="xs">
        未
      </BpiChip>
    </div>
  ),
};
