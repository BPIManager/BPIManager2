import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { songEntries, songRankingLabels } from "@/stories/review/ranking-fixtures";
import SongRankingList from "./song-ranking-list";

const meta = { title: "Complex/list/SongRankingList", component: SongRankingList } satisfies Meta<typeof SongRankingList>;
export default meta;

export const Default: StoryObj<typeof meta> = { args: { entries: songEntries, onSelect: () => {}, labels: songRankingLabels } };

export const ScoreRate: StoryObj<typeof meta> = { args: { ...Default.args, notes: 1850 } };
