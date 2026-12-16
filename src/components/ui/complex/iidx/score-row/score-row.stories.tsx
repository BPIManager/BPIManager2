import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ScoreRow from "@/components/ui/complex/iidx/score-row/score-row";
import Delta from "@/components/ui/complex/data/delta/delta";

const meta = {
  title: "Value/ScoreRow",
  component: ScoreRow,
  args: {
    title: "CHRONO DIVER -NORNIR-",
    difficulty: "LEGGENDARIA",
    difficultyLevel: 12,
    clearState: "HARD CLEAR",
    exScore: 4220,
    notes: 2222,
    columns: [
      { label: "EX", value: 4220 },
      { label: "BPI", value: "29.99" },
    ],
    onClick: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-140">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScoreRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 楽曲一覧（右に EX と BPI） */
export const Bpi: Story = {};

/** 全曲（☆10以下を含むので BPI の代わりに Rate） */
export const Rate: Story = {
  args: {
    title: "GAMBOL",
    difficulty: "NORMAL",
    difficultyLevel: 3,
    clearState: "FULLCOMBO CLEAR",
    exScore: 520,
    notes: 280,
    columns: [
      { label: "EX", value: 520 },
      { label: "Rate", value: "92.9%" },
    ],
  },
};

/** 前のバージョンと比べる（前の値と差を下に出す） */
export const Compare: Story = {
  args: {
    columns: [
      {
        label: "EX",
        value: 4220,
        extra: (
          <>
            <span className="text-2xs text-bpim-muted">前: 4180</span>
            <Delta value={40} />
          </>
        ),
      },
      {
        label: "BPI",
        value: "29.99",
        extra: (
          <>
            <span className="text-2xs text-bpim-muted">前: 30.41</span>
            <Delta value={-0.42} digits={2} />
          </>
        ),
      },
    ],
  },
};

/** 未プレイ（ランプなし・DJ RANK なし） */
export const NoPlay: Story = {
  args: {
    clearState: null,
    exScore: null,
    columns: [
      { label: "EX", value: "---" },
      { label: "BPI", value: "---" },
    ],
    dim: "medium",
  },
};
