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

const FONT_SIZES = ["8px", "9px", "10px", "11px", "12px", "13px", "14px", "16px", "18px", "20px", "24px", "30px"];

const RADII = ["rounded-sm", "rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl", "rounded-full"];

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

const FontSizes = () => (
  <div className="flex flex-col gap-2">
    {FONT_SIZES.map((size) => (
      <div key={size} className="flex items-baseline gap-4">
        <code className="w-12 shrink-0 text-xs text-bpim-muted">{size}</code>
        <span style={{ fontSize: size }}>AA 2985 BPI 42.15 ☆12 冥</span>
      </div>
    ))}
  </div>
);

const Radii = () => (
  <div className="flex flex-wrap gap-4">
    {RADII.map((r) => (
      <div key={r} className="flex flex-col items-center gap-1.5">
        <div className={`size-16 border border-bpim-border bg-bpim-surface-2 ${r}`} />
        <code className="text-xs text-bpim-muted">{r}</code>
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
export const FontSizeScale: Story = { render: () => <FontSizes /> };
export const Radius: Story = { render: () => <Radii /> };
