import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { songEntries, songRankingLabels } from "@/stories/review/ranking-fixtures";
import { SongRankingRow } from "./song-ranking-row";

const meta = { title: "Complex/row/SongRankingRow", component: SongRankingRow } satisfies Meta<typeof SongRankingRow>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  args: { row: songEntries[2], selfExScore: songEntries[29].exScore, onNavigate: () => {}, labels: songRankingLabels },
  render: (args) => <div className="h-12"><SongRankingRow {...args} /></div>,
};
