import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import GapBar from "@/components/ui/complex/data/gap-bar/gap-bar";

const meta = {
  title: "Data/GapBar",
  component: GapBar,
  args: { gap: 3.2, max: 8, paint: "info", label: "+3.20" },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GapBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** プラスは右へ */
export const Positive: Story = {};
/** マイナスは左へ */
export const Negative: Story = {
  args: { gap: -5.1, paint: "warning", label: "-5.10" },
};
export const WithLeading: Story = {
  args: {
    leading: <span className="text-xs text-bpim-muted">BPI差</span>,
  },
};
