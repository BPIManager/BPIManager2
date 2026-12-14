import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
const variants = [
  "primary",
  "soft",
  "secondary",
  "outline",
  "ghost",
  "success",
  "warning",
  "info",
  "danger",
  "destructive",
  "link",
] as const;

const cases: ReviewCase[] = [
  {
    label: "主操作の色と余白",
    sources: ["src/pages/analytics.tsx"],
    current: (
      <Button
        background="primary"
        textWeight="bold"
        foreground="white"
        hoverBackground="primary-strong"
        paddingX="4xl"
      >
        比較する
      </Button>
    ),
    proposal: (
      <Button variant="primary" size="md" paddingX="4xl">
        比較する
      </Button>
    ),
  },
  {
    label: "小さい送信操作",
    sources: ["src/components/partials/common/Songs/SongNoteCard/index.tsx"],
    current: (
      <Button
        size="sm"
        radius="full"
        background="primary"
        textSize="xs"
        textWeight="bold"
        foreground="background"
        hoverBackground="primary-strong"
        height="6"
      >
        投稿
      </Button>
    ),
    proposal: (
      <Button variant="primary" size="xs">
        投稿
      </Button>
    ),
  },
];

const meta = {
  title: "Review/Buttons",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => (
    <ReviewComparison
      title="ボタン"
      preview={
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            {sizes.map((size) => (
              <Button key={size} size={size}>
                {size}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {variants.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
          </div>
        </div>
      }
      scope="全サイズで角丸を共通にし、サイズは高さと文字サイズを一緒に決めます。variant は BPIM のテーマ色から背景・文字・hover を選びます。幅や配置など画面固有の調整だけを className に残します。"
      cases={cases}
    />
  ),
};
