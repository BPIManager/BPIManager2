import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ConnectPanel from "@/components/ui/complex/form/connect-panel/connect-panel";

const noop = () => {};
const url = "https://bpi2.poyashi.me/api/mcp";

const meta = {
  title: "Form/ConnectPanel",
  component: ConnectPanel,
  args: {
    title: "BPIM2をAIにつなぐ",
    lead: "登録すると、自分のスコアや譜面のことをAIに聞けます。",
    apps: {
      label: "使っているAI",
      options: [
        { id: "claude", label: "Claude" },
        { id: "claude-code", label: "Claude Code" },
      ],
      value: "claude",
      onChange: noop,
    },
    field: { value: url, copyLabel: "URLをコピー", onCopy: noop },
    steps: [
      { title: "追加画面を開く", body: "左のメニューの「プラグイン」を開く" },
      { title: "URLを貼り付ける", body: "コピーしたURLを貼り付けて、追加する" },
      { title: "BPIM2にログインする", body: "ログインして許可する" },
    ],
    link: { label: "Claudeの追加画面を開く", href: "#" },
    note: "無料プランでも使えます。",
  },
} satisfies Meta<typeof ConnectPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Copied: Story = {
  args: {
    field: {
      value: url,
      copyLabel: "コピーしました",
      copied: true,
      onCopy: noop,
    },
  },
};
export const LongCommand: Story = {
  args: {
    field: {
      value: `claude mcp add --transport http bpim2 ${url}`,
      copyLabel: "コマンドをコピー",
      onCopy: noop,
    },
    link: undefined,
    note: undefined,
  },
};
