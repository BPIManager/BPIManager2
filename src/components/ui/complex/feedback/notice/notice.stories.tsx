import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import Notice from "@/components/ui/complex/feedback/notice/notice";

const meta = {
  title: "Feedback/Notice",
  component: Notice,
  args: {
    tone: "info",
    children: "RANDOM で出うる配置を、押しやすさで順位づけしています。",
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Notice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Tones: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Notice tone="info">情報。本文だけのとき。</Notice>
      <Notice tone="primary" title="目標を自動で調整しました">
        元の目標: 45.00
      </Notice>
      <Notice tone="success" title="すでに達成しています" />
      <Notice tone="warning" title="この目標には届きません">
        <p className="text-bpim-muted">
          もっと多くの曲を対象にしてみてください。
        </p>
      </Notice>
      <Notice tone="danger">
        CSV のバージョンが選んだバージョンと違います。
      </Notice>
    </div>
  ),
};
export const WithAction: Story = {
  args: {
    tone: "danger",
    children: "この記録を取り消します。",
    action: (
      <Button size="sm" variant="destructive">
        取り消す
      </Button>
    ),
  },
};
export const NoIcon: Story = { args: { icon: null } };
