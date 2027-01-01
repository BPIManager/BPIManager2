import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import PromptBox from "@/components/ui/complex/form/prompt-box/prompt-box";

const meta = {
  title: "Form/PromptBox",
  component: PromptBox,
  args: {
    text: "AAAまであと少しの☆12を10曲教えて",
    copyLabel: "コピー",
    onCopy: () => {},
  },
} satisfies Meta<typeof PromptBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Copied: Story = { args: { copied: true } };
export const Long: Story = {
  args: {
    text: "アリーナでDJ ○○、DJ ○○、DJ ○○と当たった。全員に刺さりそうな曲を5曲、おすすめのオプション付きで教えて",
  },
};
