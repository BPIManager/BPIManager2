import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ArenaClassBadge from "./arena-class-badge";

const meta = {
  title: "Complex/value/ArenaClassBadge",
  component: ArenaClassBadge,
} satisfies Meta<typeof ArenaClassBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { arenaClass: "A1" },
} satisfies Story;
