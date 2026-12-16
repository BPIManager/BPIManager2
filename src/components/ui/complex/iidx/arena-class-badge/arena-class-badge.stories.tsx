import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";

const CLASSES = ["A1", "A2", "A3", "A4", "A5", "B1", "B2", "B3", "B4", "B5"];

const meta = {
  title: "Value/ArenaClassBadge",
  component: ArenaClassBadge,
  args: { arenaClass: "A1" },
} satisfies Meta<typeof ArenaClassBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AllClasses: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {[false, true].map((contained) => (
        <div
          key={String(contained)}
          className="flex flex-wrap items-center gap-2"
        >
          {CLASSES.map((c) => (
            <ArenaClassBadge key={c} arenaClass={c} contained={contained} />
          ))}
          <ArenaClassBadge arenaClass={null} contained={contained} />
        </div>
      ))}
    </div>
  ),
};
