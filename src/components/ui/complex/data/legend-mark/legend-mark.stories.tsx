import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LegendMark from "@/components/ui/complex/data/legend-mark/legend-mark";

const meta = {
  title: "Value/LegendMark",
  component: LegendMark,
  args: { kind: "dot" },
} satisfies Meta<typeof LegendMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Kinds: Story = {
  render: () => (
    <div className="flex items-center gap-4 text-xs text-bpim-muted">
      <span className="flex items-center gap-1">
        <LegendMark kind="dot" /> 期間のBPI
      </span>
      <span className="flex items-center gap-1">
        <LegendMark kind="band" /> 25〜75%
      </span>
      <span className="flex items-center gap-1">
        <LegendMark kind="dash" tone="warning" /> 効率
      </span>
      <span className="flex items-center gap-1">
        <LegendMark kind="dash" tone="muted" /> 最小・最大
      </span>
    </div>
  ),
};
