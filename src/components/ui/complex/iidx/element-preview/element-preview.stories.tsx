import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ElementPreview from "@/components/ui/complex/iidx/element-preview/element-preview";

const meta = {
  title: "IIDX/ElementPreview",
  component: ElementPreview,
  args: { element: "density" },
} satisfies Meta<typeof ElementPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Density: Story = {};
export const Soflan: Story = { args: { element: "soflan" } };
