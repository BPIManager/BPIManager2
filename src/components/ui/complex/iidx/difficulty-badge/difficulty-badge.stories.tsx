import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DifficultyBadge from "@/components/ui/complex/iidx/difficulty-badge/difficulty-badge";

const meta = {
  title: "Value/DifficultyBadge",
  component: DifficultyBadge,
  args: { difficulty: "ANOTHER", level: 12 },
} satisfies Meta<typeof DifficultyBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AllDifficulties: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["sm", "md"] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty="HYPER" level={11} size={size} />
          <DifficultyBadge difficulty="ANOTHER" level={12} size={size} />
          <DifficultyBadge difficulty="LEGGENDARIA" level={12} size={size} />
          <DifficultyBadge difficulty="NORMAL" level={8} size={size} />
        </div>
      ))}
    </div>
  ),
};
