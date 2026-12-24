import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import VersusBar from "@/components/ui/complex/data/versus-bar/versus-bar";

const meta = {
  title: "Data/VersusBar",
  component: VersusBar,
  args: { win: 243, draw: 6, lose: 98 },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VersusBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Behind: Story = { args: { win: 12, draw: 1, lose: 340 } };
export const Empty: Story = { args: { win: 0, draw: 0, lose: 0 } };
