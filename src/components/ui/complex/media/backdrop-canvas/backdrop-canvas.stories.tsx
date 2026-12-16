import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BackdropCanvas from "@/components/ui/complex/media/backdrop-canvas/backdrop-canvas";

const meta = {
  title: "Media/BackdropCanvas",
  component: BackdropCanvas,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof BackdropCanvas>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 画面いっぱいの背景（ここでは塗っただけの canvas） */
export const Default: Story = {
  args: {
    children: <canvas className="bg-linear-to-br from-pink-200 to-sky-200" />,
  },
  render: (args) => (
    <div className="relative z-0 p-6">
      <BackdropCanvas {...args} />
      <p className="text-sm font-bold">中身は背景の上に重なる</p>
    </div>
  ),
};

/** ドット絵の背景（拡大してもぼかさない） */
export const Pixelated: Story = {
  ...Default,
  args: { ...Default.args, pixelated: true },
};
