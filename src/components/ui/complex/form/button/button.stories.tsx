import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Play, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const meta = {
  title: "Form/Button",
  component: Button,
  args: { children: "保存する" },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
  "success",
  "soft",
  "ghostDanger",
  "overlay",
] as const;

export const Default: Story = {};
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      {VARIANTS.map((v) => (
        <Button key={v} variant={v}>
          {v}
        </Button>
      ))}
    </div>
  ),
};
export const Icons: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Button variant="overlay" size="icon" shape="pill" aria-label="再生">
        <Play aria-hidden />
      </Button>
      <Button variant="ghostDanger" size="icon-sm" aria-label="削除">
        <Trash2 aria-hidden />
      </Button>
    </div>
  ),
};
export const CallToAction: Story = {
  args: { size: "cta", children: "Ci-en で支援する" },
};
