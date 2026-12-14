import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { songs } from "@/stories/review/score-comparison-fixtures";
import AllSongsScoreRow from "./all-songs-score-row";

const meta = {
  title: "Complex/row/AllSongsScoreRow",
  component: AllSongsScoreRow,
} satisfies Meta<typeof AllSongsScoreRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { song: songs[1], onSelect: () => {} },
} satisfies Story;
