import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import HelpTooltip, {
  HelpSection,
} from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";

const openPanel: Story["play"] = async ({ canvasElement }) => {
  const trigger = within(canvasElement.ownerDocument.body).getAllByRole(
    "button",
    { name: /^(ヘルプ|Help|說明|도움말)$/ },
  )[0];
  await userEvent.click(trigger);
  await expect(
    within(canvasElement.ownerDocument.body).getByRole("dialog"),
  ).toBeVisible();
};

const meta = {
  title: "Feedback/HelpTooltip",
  component: HelpTooltip,
  args: { align: "left", children: null },
  parameters: { layout: "padded" },
} satisfies Meta<typeof HelpTooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextOnly: Story = {
  render: (args) => (
    <div className="flex items-center gap-1">
      <span className="text-sm font-bold text-bpim-text">更新の内訳</span>
      <HelpTooltip {...args}>
        このバッチで更新されたスコアのうち、自己ベストを更新した譜面の数です。
      </HelpTooltip>
    </div>
  ),
  play: openPanel,
};

export const WithSections: Story = {
  render: (args) => (
    <div className="flex items-center gap-1">
      <span className="text-sm font-black text-bpim-text">ARENAモード戦績</span>
      <HelpTooltip {...args}>
        <HelpSection title="概要">
          <p>
            公式サイトの ARENA
            ランキングから、あなたの順位と勝利数の推移をまとめています。
          </p>
        </HelpSection>
        <HelpSection title="データの取得">
          <p>
            ランキングは 1
            時間ごとに取得しています。取得できなかった時間帯は線がつながりません。
          </p>
        </HelpSection>
        <HelpSection title="表示の単位">
          <ul className="flex flex-col gap-1">
            <li>日別：1 日ごとの最終値</li>
            <li>週別：1 週間ごとの最終値</li>
            <li>シーズン：開催期間全体の推移</li>
          </ul>
        </HelpSection>
      </HelpTooltip>
    </div>
  ),
  play: openPanel,
};

export const AlignRight: Story = {
  args: { align: "right" },
  render: (args) => (
    <div className="flex justify-end">
      <div className="flex items-center gap-1">
        <span className="text-sm font-bold text-bpim-text">右端に置く場合</span>
        <HelpTooltip {...args}>
          パネルはアイコンの右端に揃えて開きます。
        </HelpTooltip>
      </div>
    </div>
  ),
  play: openPanel,
};

export const InsideDialog: Story = {
  render: (args) => (
    <Dialog open>
      <DialogContent>
        <DialogTitle className="flex items-center gap-1">
          ダイアログの中
          <HelpTooltip {...args}>
            ダイアログの中で開いても、パネルはダイアログより手前に出ます。
          </HelpTooltip>
        </DialogTitle>
        <p className="text-xs text-bpim-muted">ダイアログ本文</p>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(body.getByRole("button", { name: /^(ヘルプ|Help|說明|도움말)$/ }));
    await expect(body.getAllByRole("dialog")).toHaveLength(2);
  },
};
