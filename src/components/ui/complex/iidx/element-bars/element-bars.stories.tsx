import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementBars from "@/components/ui/complex/iidx/element-bars/element-bars";

const elements = (Object.keys(ELEMENT_LABELS) as ElementId[])
  .slice(0, 4)
  .map((element, i) => ({
    element,
    strength: 90 - i * 15,
    share: 0.6 - i * 0.15,
    isMain: i === 0,
    sections: [],
  }));

const meta = {
  title: "IIDX/ElementBars",
  component: ElementBars,
  args: { songId: 1, elements, onOpen: () => {} },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ElementBars>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 押すと onOpen を呼ぶ。渡さなければ楽曲ページの譜面タブへのリンクになる */
export const Default: Story = {};
/** 目立つ要素が無い譜面 */
export const Empty: Story = { args: { elements: [] } };
