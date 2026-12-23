import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CompactSongRow from "@/components/ui/complex/iidx/compact-song-row/compact-song-row";

const meta = {
  title: "IIDX/CompactSongRow",
  component: CompactSongRow,
  args: {
    title: "CHRONO DIVER -NORNIR-",
    difficulty: "LEGGENDARIA",
    difficultyLevel: 12,
    clearState: "HARD CLEAR",
    values: [
      { label: "EX", value: 4220 },
      { label: "BPI", value: "29.99", tone: "primary" },
    ],
    onClick: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-96 rounded-xl border border-bpim-border bg-bpim-surface">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CompactSongRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** おすすめの曲（左に順位） */
export const WithRank: Story = {
  args: {
    leading: (
      <span className="w-4 shrink-0 text-center text-2xs text-bpim-subtle">
        1
      </span>
    ),
  },
};

/** 保存した比較（あと何点で抜けるか） */
export const ToBeat: Story = {
  args: {
    title: "Fascination MAXX",
    difficulty: "ANOTHER",
    clearState: "EX HARD CLEAR",
    values: [
      { label: "EX", value: 2167 },
      { label: "あと", value: "12点", tone: "warning" },
    ],
  },
};

/** 抜かれそうな曲（ランプの代わりに注意の色、☆の代わりに相手の名前） */
export const NearLose: Story = {
  args: {
    title: "Colorful Cookie",
    difficulty: "ANOTHER",
    accent: "warning",
    sub: "RIVAL",
    values: [
      { label: "My EX", value: 3413 },
      { label: "あと", value: "3点", tone: "warning" },
    ],
  },
};
/** 長い曲名は省略し、右の値を押し出さない */
export const LongTitle: Story = {
  args: {
    title:
      "とても長い曲名を付けた譜面で名前が省略されて右の値を押し出さないことを確かめる -Extended Long Version-",
  },
};
