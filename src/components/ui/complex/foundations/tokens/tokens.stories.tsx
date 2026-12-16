import type { Meta, StoryObj } from "@storybook/nextjs-vite";

const COLOR_TOKENS = [
  "bg",
  "surface",
  "surface-2",
  "overlay",
  "primary",
  "primary-dim",
  "border",
  "border-dim",
  "chart-grid",
  "text",
  "text-muted",
  "text-subtle",
  "success",
  "danger",
  "warning",
  "info",
] as const;

const SURFACES = [
  { className: "bg-bpim-bg", label: "bg", usage: "ページの地" },
  {
    className: "bg-bpim-surface",
    label: "surface",
    usage: "最上位のカード・パネル",
  },
  {
    className: "bg-bpim-surface-2",
    label: "surface-2",
    usage: "カード内の tint ブロック・入力",
  },
  {
    className: "bg-bpim-overlay",
    label: "overlay",
    usage: "ポップオーバー・ホバー・選択肢の地",
  },
] as const;

const FONT_SIZES = [
  {
    className: "text-2xs",
    px: "10px",
    usage: "バッジ・チャート軸など密な表示",
  },
  { className: "text-xs", px: "12px", usage: "本文・メタ情報・ラベル" },
  { className: "text-sm", px: "14px", usage: "カード見出し・主要な行" },
  { className: "text-base", px: "16px", usage: "強調したい数値" },
  { className: "text-xl", px: "20px", usage: "統計タイルの値" },
  { className: "text-2xl", px: "24px", usage: "ページ見出し" },
] as const;

const RADII = [
  { className: "rounded-2xl", usage: "最上位のカード・パネル" },
  { className: "rounded-xl", usage: "カード内の tint ブロック・モーダル" },
  { className: "rounded-lg", usage: "ボタン・入力・リスト行" },
  { className: "rounded-md", usage: "コントロール内の個々のボタン" },
  { className: "rounded-sm", usage: "ごく小さい要素" },
  { className: "rounded-full", usage: "アバター・ピル" },
] as const;

const Colors = () => (
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
    {COLOR_TOKENS.map((name) => (
      <div key={name} className="flex flex-col gap-1.5">
        <div
          className="h-14 rounded-md border border-bpim-border"
          style={{ background: `hsl(var(--bpim-${name}))` }}
        />
        <code className="text-xs text-bpim-muted">--bpim-{name}</code>
      </div>
    ))}
  </div>
);

const Surfaces = () => (
  <div className="flex flex-col gap-3 rounded-2xl bg-bpim-bg p-4">
    {SURFACES.map(({ className, label, usage }) => (
      <div
        key={label}
        className={`flex items-center justify-between gap-4 rounded-xl border border-bpim-border p-4 ${className}`}
      >
        <code className="text-xs text-bpim-text">{label}</code>
        <span className="text-xs text-bpim-muted">{usage}</span>
      </div>
    ))}
  </div>
);

const FontSizes = () => (
  <div className="flex flex-col gap-3">
    {FONT_SIZES.map(({ className, px, usage }) => (
      <div key={className} className="flex items-baseline gap-4">
        <code className="w-20 shrink-0 text-xs text-bpim-muted">
          {className}
        </code>
        <code className="w-10 shrink-0 text-xs text-bpim-subtle">{px}</code>
        <span className={`${className} text-bpim-text`}>
          AA 2985 BPI 42.15 ☆12
        </span>
        <span className="text-xs text-bpim-muted">{usage}</span>
      </div>
    ))}
  </div>
);

const Radii = () => (
  <div className="flex flex-wrap gap-6">
    {RADII.map(({ className, usage }) => (
      <div key={className} className="flex w-28 flex-col items-center gap-1.5">
        <div
          className={`size-16 border border-bpim-border bg-bpim-surface-2 ${className}`}
        />
        <code className="text-xs text-bpim-text">{className}</code>
        <span className="text-center text-xs text-bpim-muted">{usage}</span>
      </div>
    ))}
  </div>
);

const meta = {
  title: "Foundations/Tokens",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ColorTokens: Story = { render: () => <Colors /> };
export const SurfaceLayers: Story = { render: () => <Surfaces /> };
export const FontSizeScale: Story = { render: () => <FontSizes /> };
export const Radius: Story = { render: () => <Radii /> };
