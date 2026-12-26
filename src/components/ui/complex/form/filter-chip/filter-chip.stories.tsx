import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FilterChip from "@/components/ui/complex/form/filter-chip/filter-chip";

const meta = {
  title: "Form/FilterChip",
  component: FilterChip,
  args: { label: "34 ZINRAI", detail: "☆12" },
} satisfies Meta<typeof FilterChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Expanded: Story = { args: { "aria-expanded": true } };
