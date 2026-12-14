import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ErrorState from "./error-state";

const meta = {
  title: "Complex/status/ErrorState",
  component: ErrorState,
} satisfies Meta<typeof ErrorState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { title: "データを取得できませんでした", description: "時間をおいてもう一度お試しください。", code: 500, retry: { label: "再試行", onClick: () => {} } },
} satisfies Story;
