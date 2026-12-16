import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HoverColor from "@/components/ui/complex/media/hover-color/hover-color";

const meta = {
  title: "Media/HoverColor",
  component: HoverColor,
  decorators: [
    (Story) => (
      <div className="group w-48">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HoverColor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 触れると色が戻る */
export const Default: Story = {
  args: {
    children: (
      <div className="aspect-4/3 rounded-lg bg-linear-to-br from-sky-400 to-emerald-400" />
    ),
  },
};
