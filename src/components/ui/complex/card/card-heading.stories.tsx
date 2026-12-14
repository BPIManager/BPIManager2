import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CardHeading from "./card-heading";

const meta = {
  title: "Complex/card/CardHeading",
  component: CardHeading,
} satisfies Meta<typeof CardHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { title: "ARENAモード戦績", help: { label: "ARENAモード戦績の説明", closeLabel: "閉じる", content: "公式ランキングの順位と勝利数の推移を表示します。" } },
} satisfies Story;
