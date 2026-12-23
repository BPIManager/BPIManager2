import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";

type Args = Omit<
  React.ComponentProps<typeof ActionConfirmDialog>,
  "isOpen" | "onClose" | "onConfirm"
>;

const Demo = (args: Args) => {
  const [open, setOpen] = useState(true);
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
};

const meta = {
  title: "Overlay/ActionConfirmDialog",
  component: Demo,
  args: {
    title: "この更新ログを削除しますか？",
    description: "削除したスコアは元に戻せません。",
    confirmLabel: "削除する",
    isDestructive: true,
  },
} satisfies Meta<typeof Demo>;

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
