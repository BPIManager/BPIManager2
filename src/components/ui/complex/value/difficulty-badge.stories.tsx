import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DifficultyBadge from "./difficulty-badge";

const meta = {
  title: "Complex/value/DifficultyBadge",
  component: DifficultyBadge,
} satisfies Meta<typeof DifficultyBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { difficulty: "ANOTHER" },
} satisfies Story;
