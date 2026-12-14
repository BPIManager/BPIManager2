import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { songs } from "@/stories/review/score-comparison-fixtures";
import AllSongsScoreList from "./all-songs-score-list";

const meta = {
  title: "Complex/list/AllSongsScoreList",
  component: AllSongsScoreList,
} satisfies Meta<typeof AllSongsScoreList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { caption: "全曲のスコア一覧", songs, onSongSelect: () => {} },
} satisfies Story;
