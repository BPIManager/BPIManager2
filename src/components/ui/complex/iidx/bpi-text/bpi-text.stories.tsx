import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BpiText from "@/components/ui/complex/iidx/bpi-text/bpi-text";

const meta: Meta<typeof BpiText> = {
  title: "complex/iidx/BpiText",
  component: BpiText,
};
export default meta;

export const Scale: StoryObj<typeof BpiText> = {
  render: () => (
    <div className="flex gap-3 font-bold tabular-nums">
      {[-8, 5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 105].map((bpi) => (
        <BpiText key={bpi} bpi={bpi} />
      ))}
    </div>
  ),
};
