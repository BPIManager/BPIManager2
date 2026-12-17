import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import RateRing from "@/components/ui/complex/data/rate-ring/rate-ring";
import Text from "@/components/ui/complex/layout/box/text";

const meta = {
  title: "Data/RateRing",
  component: RateRing,
  args: { label: "縦連", rate: 0.873 },
} satisfies Meta<typeof RateRing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithDetail: Story = {
  args: {
    children: (
      <Text textStyle="body" tone="muted" numeric>
        120 ノーツ
      </Text>
    ),
  },
};
export const WithHelp: Story = {
  args: { help: <HelpTooltip>ノーツが少ないので、参考値です。</HelpTooltip> },
};
export const Zero: Story = { args: { rate: 0 } };
export const Full: Story = { args: { rate: 1 } };
