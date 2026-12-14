import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { previousVersionLabels, songs } from "@/stories/review/score-comparison-fixtures";
import ScoreRow from "./score-row";

const meta = {
  title: "Complex/row/ScoreRow",
  component: ScoreRow,
} satisfies Meta<typeof ScoreRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { song: songs[0], comparison: previousVersionLabels, onSelect: () => {} },
} satisfies Story;
