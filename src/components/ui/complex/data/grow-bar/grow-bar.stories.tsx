import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import GrowBar from "@/components/ui/complex/data/grow-bar/grow-bar";

const meta = {
  title: "Value/GrowBar",
  component: GrowBar,
  args: { height: "70%", color: "#3b82f6", edgeColor: "#60a5fa" },
  decorators: [
    (Story) => (
      <div className="flex h-24 w-8 items-end">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GrowBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Faint: Story = { args: { faint: true, edgeColor: "#f59e0b" } };
