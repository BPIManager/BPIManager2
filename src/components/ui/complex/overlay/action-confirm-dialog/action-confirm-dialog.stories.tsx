import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";

const meta = {
  title: "Overlay/ActionConfirmDialog",
  component: ActionConfirmDialog,
  args: {
    title: "この更新ログを削除しますか？",
    description: "削除したスコアは元に戻せません。",
    confirmLabel: "削除する",
    isDestructive: true,
    isOpen: true,
    onClose: () => {},
    onConfirm: () => {},
  },
  render: function Render(args) {
    const [open, setOpen] = useState(args.isOpen);
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          開く
        </Button>
        <ActionConfirmDialog
          {...args}
          isOpen={open}
          onClose={() => setOpen(false)}
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
} satisfies Meta<typeof ActionConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Destructive: Story = {};
export const Default: Story = {
  args: {
    title: "フォローを解除しますか？",
    description: "相手には通知されません。",
    confirmLabel: "解除する",
    isDestructive: false,
  },
};
export const Loading: Story = { args: { isLoading: true } };
