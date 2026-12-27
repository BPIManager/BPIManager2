import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Flex from "@/components/ui/complex/layout/box/flex";
import { Button } from "@/components/ui/button";
import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";

const meta = {
  title: "Media/TileLoader",
  component: TileLoader,
  args: { size: "xl", tone: "primary", label: "読み込み中" },
} satisfies Meta<typeof TileLoader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 大きさの段と、文字色に従う様子 */
export const Sizes: Story = {
  render: () => (
    <Flex align="center" gap={4} tone="muted">
      <TileLoader size="xs" />
      <TileLoader size="sm" />
      <TileLoader size="md" />
      <TileLoader size="lg" />
      <TileLoader size="xl" tone="primary" />
      <Button disabled>
        <TileLoader />
        保存中
      </Button>
    </Flex>
  ),
};
