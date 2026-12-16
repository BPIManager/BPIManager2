import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";

const meta = {
  title: "Chart/RivalLegend",
  component: RivalLegend,
  args: { myName: "あなた", rivalName: "ライバル" },
} satisfies Meta<typeof RivalLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LongNames: Story = {
  args: {
    myName: "とても長いユーザー名のプレイヤー",
    rivalName: "RIVAL-PLAYER-0001",
  },
};
export const Line: Story = { args: { marker: "line" } };
