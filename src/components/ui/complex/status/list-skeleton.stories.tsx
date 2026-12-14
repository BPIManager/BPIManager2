import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ListSkeleton from "./list-skeleton";

const meta = {
  title: "Complex/status/ListSkeleton",
  component: ListSkeleton,
} satisfies Meta<typeof ListSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "楽曲一覧を読み込んでいます", rows: 4 },
} satisfies Story;
