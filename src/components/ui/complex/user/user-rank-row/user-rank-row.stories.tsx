import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import UserRankRow, {
  RankValue,
} from "@/components/ui/complex/user/user-rank-row/user-rank-row";
import BpiChip from "@/components/ui/complex/iidx/bpi-chip/bpi-chip";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";

const meta = {
  title: "User/UserRankRow",
  component: UserRankRow,
  args: {
    rank: 12,
    name: "POCHI",
    sub: <ArenaClassBadge arenaClass="A1" size="sm" />,
    children: <BpiChip bpi={52.31} variant="outline" />,
    onClick: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UserRankRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 総合 BPI のランキング */
export const Default: Story = {};
export const Self: Story = { args: { self: true } };
export const Locked: Story = { args: { locked: true } };

/** 長い名前は省略し、右の値を押し出さない */
export const LongName: Story = {
  args: { rank: 1234, name: "とても長いユーザー名を設定しているプレイヤーの表示を確かめる" },
};

/** IIDX Tower のランキング（値を 3 つ並べる） */
export const Tower: Story = {
  args: {
    density: "compact",
    sub: <span className="text-2xs text-bpim-muted">1234-5678</span>,
    children: (
      <span className="flex items-center gap-1">
        <RankValue label="合計">12,345</RankValue>
        <RankValue label="鍵盤" tone="primary">
          10,000
        </RankValue>
        <RankValue label="スクラッチ" tone="warning">
          2,345
        </RankValue>
      </span>
    ),
  },
};
