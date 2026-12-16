import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";

const meta = {
  title: "Value/DifficultyChip",
  component: DifficultyChip,
  args: { difficulty: "ANOTHER", children: "A" },
} satisfies Meta<typeof DifficultyChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Shapes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["tag", "label", "level"] as const).map((shape) => (
        <div key={shape} className="flex flex-wrap items-center gap-2">
          {["NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA", "UNKNOWN"].map((d) => (
            <DifficultyChip key={d} difficulty={d} shape={shape}>
              {shape === "level" ? 12 : shape === "tag" ? d.charAt(0) : d}
            </DifficultyChip>
          ))}
        </div>
      ))}
    </div>
  ),
};
