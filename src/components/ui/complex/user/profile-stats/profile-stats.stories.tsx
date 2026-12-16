import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import ProfileStats from "@/components/ui/complex/user/profile-stats/profile-stats";

const meta = {
  title: "User/ProfileStats",
  component: ProfileStats,
  parameters: { layout: "padded" },
  args: {
    main: { key: "bpi", label: "総合BPI", value: "34.12" },
    stats: [
      {
        key: "arena",
        label: "アリーナクラス 現在 / 最高",
        value: (
          <>
            <ArenaClassBadge arenaClass="A2" contained />
            <span className="text-bpim-muted">/</span>
            <ArenaClassBadge arenaClass="A1" size="sm" />
          </>
        ),
      },
      { key: "area", label: "エリア", value: "大阪府" },
      { key: "grade", label: "段位 SP/DP", value: "中伝 / -" },
    ],
    footer: (
      <div className="flex justify-between px-3 py-2 text-xs text-bpim-muted">
        <span>バージョン別履歴</span>
        <span>最終更新 2026-12-16 23:00</span>
      </div>
    ),
  },
} satisfies Meta<typeof ProfileStats>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithoutFooter: Story = { args: { footer: undefined } };
