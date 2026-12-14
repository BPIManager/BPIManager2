import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ClearLamp from "./clear-lamp";

const meta = {
  title: "Complex/value/ClearLamp",
  component: ClearLamp,
} satisfies Meta<typeof ClearLamp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { state: "CLEAR" },
} satisfies Story;
