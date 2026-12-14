import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import ConfirmDeleteDialog from "./confirm-delete-dialog";

const meta = {
  title: "Complex/dialog/ConfirmDeleteDialog",
  component: ConfirmDeleteDialog,
} satisfies Meta<typeof ConfirmDeleteDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { open: false, title: "保存した比較を削除しますか？", description: "削除後は、この比較を保存し直す必要があります。", cancelLabel: "キャンセル", confirmLabel: "削除", onCancel: () => {}, onConfirm: () => {} },
  render: function Preview(args) {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <Button onClick={() => setOpen(true)}>確認を開く</Button>
        <ConfirmDeleteDialog {...args} open={open} onCancel={() => setOpen(false)} onConfirm={() => setOpen(false)} />
      </>
    );
  },
} satisfies Story;
