import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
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
/** 絞り込みを固定し、一覧を端まで広げる */
export const FilterAndFlushList: Story = {
  args: {
    title: "ライバルを選ぶ",
    description: undefined,
    icon: <ListFilter className="h-5 w-5" />,
    height: "tall",
    size: "lg",
    padded: false,
    gap: 0,
    headerExtra: <SearchField value="" onChange={() => {}} label="名前で絞る" />,
    children: Array.from({ length: 30 }, (_, i) => (
      <Surface key={i} variant="divided" padding="md">
        <Text textStyle="body">ライバル {i + 1}</Text>
      </Surface>
    )),
  },
};
/** 独自の見出しを headerExtra に置き、title は読み上げにだけ使う */
export const CustomHeader: Story = {
  args: {
    title: "POCHI との比較",
    hideTitle: true,
    description: undefined,
    headerExtra: (
      <Flex direction="col" align="center" gap={1}>
        <Text textStyle="title">POCHI</Text>
        <Text textStyle="caption" tone="muted">
          42 勝 18 敗
        </Text>
      </Flex>
    ),
    children: rows.slice(0, 3),
  },
};
/** 別の面の上に重ねて開く */
export const Stacked: Story = {
  args: {
    title: "目標を編集",
    children: (
      <ResponsiveSheet
        stacked
        size="sm"
        title="譜面を選ぶ"
        trigger={<Button variant="outline">譜面を選ぶ</Button>}
      >
        {rows.slice(0, 3)}
      </ResponsiveSheet>
    ),
  },
};
/** PC での幅の段 */
export const Sizes: Story = {
  args: { description: undefined, children: rows.slice(0, 3) },
  render: ({ trigger: _trigger, ...args }) => (
    <Flex wrap="wrap" gap={2}>
      {(["sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
        <ResponsiveSheet
          key={size}
          {...args}
          size={size}
          title={size}
          trigger={<Button variant="outline">{size}</Button>}
        />
      ))}
    </Flex>
  ),
};
/** 閉じる操作を止めて、閉じるかを呼び出し側が決める（未保存の確認等） */
export const ConfirmBeforeClose: Story = {
  args: { title: "目標を編集", trigger: undefined, children: rows.slice(0, 2) },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [asked, setAsked] = useState(false);
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          開く
        </Button>
        <ResponsiveSheet
          {...args}
          open={open}
          onOpenChange={setOpen}
          onRequestClose={() => setAsked(true)}
          footer={
            asked && (
              <Button
                variant="destructive"
                onClick={() => {
                  setAsked(false);
                  setOpen(false);
                }}
              >
                保存せずに閉じる
              </Button>
            )
          }
        />
      </>
    );
  },
};
/** 下に払って閉じられることを、つまみで示す（狭い画面だけ） */
export const Grabber: Story = {
  args: { grabber: true },
};
