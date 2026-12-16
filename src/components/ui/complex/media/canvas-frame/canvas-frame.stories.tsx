import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CanvasFrame from "@/components/ui/complex/media/canvas-frame/canvas-frame";

const meta = {
  title: "Media/CanvasFrame",
  component: CanvasFrame,
  args: {
    drag: "vertical",
    children: <canvas width={240} height={135} tabIndex={0} />,
  },
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CanvasFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
