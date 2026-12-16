import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "@/components/ui/badge";

const meta = {
  title: "Feedback/Badge",
  component: Badge,
  args: { children: "NEW" },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "success",
  "danger",
  "warning",
  "info",
  "muted",
] as const;

export const Default: Story = {};
export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {(["default", "sm"] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-2">
          {VARIANTS.map((v) => (
            <Badge key={v} variant={v} size={size}>
              {v}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};
