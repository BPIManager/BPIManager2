import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LoadingStatus from "./loading-status";

const meta = {
  title: "Complex/status/LoadingStatus",
  component: LoadingStatus,
} satisfies Meta<typeof LoadingStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "スコアを読み込んでいます" },
} satisfies Story;
