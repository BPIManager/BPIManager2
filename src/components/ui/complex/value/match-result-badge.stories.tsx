import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import MatchResultBadge from "./match-result-badge";

const meta = {
  title: "Complex/value/MatchResultBadge",
  component: MatchResultBadge,
} satisfies Meta<typeof MatchResultBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { result: "win", label: "勝利" },
} satisfies Story;
