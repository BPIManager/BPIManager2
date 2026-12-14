import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BpiHistoryChart from "./bpi-history-chart";

const meta = {
  title: "Complex/chart/BpiHistoryChart",
  component: BpiHistoryChart,
} satisfies Meta<typeof BpiHistoryChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    title: "総合 BPI の推移",
    bpiLabel: "BPI",
    countLabel: "プレー数",
    points: [
      { date: "12/1", bpi: 39.05, count: 18, cumulativeCount: 190 },
      { date: "12/7", bpi: 41.5, count: 33, cumulativeCount: 200 },
      {
        date: "12/14", bpi: 43.21, count: 24, cumulativeCount: 205,
        updatedSongs: [
          { title: "Sample Song [A]", prevExScore: 2300, newExScore: 2350, prevBpi: 40.1, newBpi: 42.3 },
          { title: "New Song [A]", prevExScore: null, newExScore: 2100, prevBpi: null, newBpi: 38.5 },
        ],
      },
    ],
  },
} satisfies Story;
