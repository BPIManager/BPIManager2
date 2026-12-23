import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RefreshCw } from "lucide-react";
import Flex from "@/components/ui/complex/layout/box/flex";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";

const meta = {
  title: "Feedback/InlineSpinner",
  component: InlineSpinner,
  args: { size: "md", tone: "muted" },
} satisfies Meta<typeof InlineSpinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 大きさの段と、アイコンの差し替え */
export const Sizes: Story = {
  render: () => (
    <Flex align="center" gap={4} tone="muted">
      <InlineSpinner size="xs" />
      <InlineSpinner size="sm" />
      <InlineSpinner size="md" />
      <InlineSpinner size="lg" />
      <InlineSpinner size="xl" tone="primary" />
      <InlineSpinner icon={RefreshCw} size="md" />
    </Flex>
  ),
};
