import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HelpTooltip from "./help-tooltip";

const meta = {
  title: "Complex/dialog/HelpTooltip",
  component: HelpTooltip,
} satisfies Meta<typeof HelpTooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "更新の内訳の説明", closeLabel: "閉じる", content: "自己ベストを更新した譜面の数です。" },
} satisfies Story;
