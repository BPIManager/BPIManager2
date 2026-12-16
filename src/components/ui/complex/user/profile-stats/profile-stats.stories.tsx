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
        shortLabel: "アリーナ 現在/最高",
        value: (
          <>
            <ArenaClassBadge arenaClass="A2" />
            <span className="text-bpim-muted">/</span>
            <ArenaClassBadge arenaClass="A1" />
          </>
        ),
      },
      {
        key: "area",
        label: "エリア",
        value: (
          <>
            大阪府
            <span className="rounded-full border border-bpim-border px-1.5 py-0.5 text-2xs">
              6位
            </span>
          </>
        ),
      },
      {
        key: "grade",
        label: "段位 SP/DP",
        shortLabel: "段位",
        value: "中伝 / -",
      },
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
export const Phone: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
