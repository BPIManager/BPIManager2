import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import TierText, {
  bpiGrowthTier,
  bpiTier,
  podiumTier,
} from "@/components/ui/complex/iidx/tier-text/tier-text";

const meta = {
  title: "Value/TierText",
  component: TierText,
  args: { tier: "gold", textStyle: "title", numeric: true, children: "1" },
} satisfies Meta<typeof TierText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 順位・BPI・BPI の伸び幅の段階 */
export const Scales: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4">
        {[1, 2, 3, 4].map((r) => (
          <TierText key={r} tier={podiumTier(r)} textStyle="title" numeric>
            {r}
          </TierText>
        ))}
      </div>
      <div className="flex gap-4">
        {[120, 80, 50, 10, -5].map((b) => (
          <TierText key={b} tier={bpiTier(b)} textStyle="heading" numeric>
            {b.toFixed(2)}
          </TierText>
        ))}
      </div>
      <div className="flex gap-4">
        {[12, 6, 4, 2, 0.5].map((d) => (
          <TierText key={d} tier={bpiGrowthTier(d)} textStyle="heading" numeric>
            +{d.toFixed(2)}
          </TierText>
        ))}
      </div>
    </div>
  ),
};
