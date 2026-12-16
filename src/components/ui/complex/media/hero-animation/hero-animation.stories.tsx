import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HeroAnimation from "@/components/ui/complex/media/hero-animation/hero-animation";

const meta = {
  title: "Media/HeroAnimation",
  component: HeroAnimation,
} satisfies Meta<typeof HeroAnimation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
