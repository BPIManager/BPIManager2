import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementChips from "@/components/ui/complex/iidx/element-chips/element-chips";

const [first, second, third] = Object.keys(ELEMENT_LABELS) as ElementId[];

const meta = {
  title: "IIDX/ElementChips",
  component: ElementChips,
  args: { elements: { [first]: 0.62, [second]: 0.41, [third]: 0.18 } },
} satisfies Meta<typeof ElementChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
