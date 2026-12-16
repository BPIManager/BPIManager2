import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";

const meta = {
  title: "Form/ToggleChip",
  component: ToggleChip,
  args: { pressed: true, children: "GREAT" },
} satisfies Meta<typeof ToggleChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FilterOn: Story = { args: { color: "text-bpim-warning" } };
export const FilterOff: Story = { args: { pressed: false } };
export const Choice: Story = {
  args: { appearance: "choice", children: "物量" },
};
export const ChoiceOff: Story = {
  args: { appearance: "choice", pressed: false, children: "縦連" },
};
export const Outline: Story = {
  args: { appearance: "outline", children: "順位" },
};
export const Solid: Story = {
  args: { appearance: "solid", children: "BPI順" },
};
export const Tab: Story = {
  args: { appearance: "tab", children: "曲一覧" },
};
