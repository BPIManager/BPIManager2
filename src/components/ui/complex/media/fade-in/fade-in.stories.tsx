import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FadeIn from "@/components/ui/complex/media/fade-in/fade-in";

const meta = {
  title: "Media/FadeIn",
  component: FadeIn,
  args: { children: <p className="text-xs">読み込んだ表</p> },
} satisfies Meta<typeof FadeIn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
