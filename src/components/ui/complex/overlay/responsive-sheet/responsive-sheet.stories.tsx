import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";

const meta = {
  title: "Overlay/ResponsiveSheet",
  component: ResponsiveSheet,
  args: {
    title: "ライバルの一覧を管理",
    description: "表示するライバルを選びます。",
    trigger: <Button variant="outline">開く</Button>,
    children: null,
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ResponsiveSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

const rows = Array.from({ length: 30 }, (_, i) => (
  <div key={i} className="rounded-lg bg-bpim-surface-2 p-3 text-xs">
    ライバル {i + 1}
  </div>
));

/** 画面幅を md（768px）未満にすると下から出る Drawer に切り替わる */
export const Default: Story = {
  args: {
    children: (
      <p className="text-xs text-bpim-muted">
        短い中身。高さは中身に合わせる。
      </p>
    ),
  },
};
export const TallList: Story = {
  args: { height: "tall", size: "xl", children: rows },
};
export const WithFooter: Story = {
  args: {
    children: rows.slice(0, 8),
    footer: (
      <>
        <Button variant="outline">閉じる</Button>
        <Button>保存</Button>
      </>
    ),
  },
};
export const Mobile: Story = {
  args: { children: rows.slice(0, 8) },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
/** 手順を進む面。戻るボタンと、見出しの右の操作 */
export const StepWithActions: Story = {
  args: {
    title: "譜面を選ぶ",
    description: undefined,
    onBack: () => {},
    actions: <Button size="sm">保存</Button>,
    children: rows.slice(0, 5),
  },
};
/** 処理中は閉じられない */
export const NotDismissible: Story = {
  args: {
    title: "取得しています",
    dismissible: false,
    children: rows.slice(0, 2),
  },
};
