import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import LegacyHelpTooltip, { HelpSection as LegacyHelpSection } from "@/components/ui/help-tooltip";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import HelpTooltip from "@/components/ui/complex/dialog/help-tooltip";
import ConfirmDeleteDialog from "@/components/ui/complex/dialog/confirm-delete-dialog";
import { Default as HelpExample } from "@/components/ui/complex/dialog/help-tooltip.stories";
import { Default as ConfirmExample } from "@/components/ui/complex/dialog/confirm-delete-dialog.stories";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";

function ConfirmationExample({ legacy = false }: { legacy?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const args = ConfirmExample.args;
  return (
    <div>
      <Button type="button" onClick={() => setOpen(true)}>確認を開く</Button>
      {legacy ? (
        <ActionConfirmDialog {...args} isOpen={open} onClose={close} onConfirm={close} isDestructive />
      ) : (
        <ConfirmDeleteDialog {...args} open={open} onCancel={close} onConfirm={close} />
      )}
    </div>
  );
}

const sections = [
  { title: "概要", description: "公式ランキングの順位と勝利数の推移です。" },
  { title: "表示の単位", description: "日ごと・週ごとの最終値を表示します。" },
];

const cases: ReviewCase[] = [
  {
    label: "更新の内訳のヘルプ",
    sources: ["src/components/ui/help-tooltip.tsx","common/Logs/LogSummary/ui.tsx"],
    current: (
      <div className="flex items-center gap-2">更新の内訳 <LegacyHelpTooltip>{HelpExample.args.content}</LegacyHelpTooltip></div>
    ),
    proposal: (
      <div className="flex items-center gap-2">更新の内訳 <HelpTooltip {...HelpExample.args} /></div>
    ),
  },
  {
    label: "項目別のヘルプ",
    sources: ["common/DashBoard/OfficialArenaHistoryCard/ui.tsx","common/DashBoard/RecommendedCard/index.tsx"],
    current: (
      <div className="flex items-center justify-end gap-2">ARENAモード戦績 <LegacyHelpTooltip align="right">
        {sections.map(({ title, description }) => <LegacyHelpSection key={title} title={title}><p>{description}</p></LegacyHelpSection>)}
      </LegacyHelpTooltip></div>
    ),
    proposal: (
      <div className="flex items-center justify-end gap-2">
        ARENAモード戦績 <HelpTooltip label="ARENAモード戦績の説明" closeLabel="閉じる" content={sections} />
      </div>
    ),
  },
  {
    label: "削除の確認",
    sources: ["modal/Confirmation/index.tsx","features/Analytics/SavedComparisons/index.tsx"],
    current: (
      <ConfirmationExample legacy />
    ),
    proposal: (
      <ConfirmationExample />
    ),
  },
];

const meta = {
  title: "Review/Dialog",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => <ReviewComparison title="ダイアログ・ヘルプ" preview={cases[0].proposal} cases={cases} />,
};
