import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { previousVersionLabels, songs } from "@/stories/review/score-comparison-fixtures";
import ScoreList from "./score-list";

const meta = {
  title: "Complex/list/ScoreList",
  component: ScoreList,
} satisfies Meta<typeof ScoreList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { caption: "スコア一覧", songs, comparison: previousVersionLabels, onSongSelect: () => {} },
} satisfies Story;
